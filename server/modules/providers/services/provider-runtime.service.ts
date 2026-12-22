import { codexImageProxyService } from '@/modules/providers/services/codex-image-proxy.service.js';
import { codexImageContextService } from '@/modules/providers/services/codex-image-context.service.js';
import { errorMessage } from '@/shared/utils.js';
import { providerRegistry } from '@/modules/providers/provider.registry.js';
import { providerModelsService } from '@/modules/providers/services/provider-models.service.js';
import { sessionsService } from '@/modules/providers/services/sessions.service.js';
import { keepAwakeService } from '@/modules/system/index.js';
import type { IProvider } from '@/shared/interfaces.js';
import type {
  AnyRecord,
  LLMProvider,
  ProviderPermissionDecision,
  ProviderRunFunction,
  ProviderRuntimeContext,
  ProviderRuntimeWriter,
  ProviderSteerInput,
  SideQuestionOutcome,
  SideQuestionRequest,
  SideQuestionSink,
} from '@/shared/types.js';
import { AppError } from '@/shared/utils.js';

type ProviderRuntimeServiceDependencies = {
  listProviders(): IProvider[];
  resolveProvider(provider: string): IProvider;
  resolveProviderSessionId(sessionId: string | null | undefined): string | null;
  resolveResumeModel(
    provider: LLMProvider,
    sessionId: string | undefined,
    requestedModel?: string | null,
  ): Promise<string | undefined>;
  getProviderModels: typeof providerModelsService.getProviderModels;
  /**
   * Builds the SDK query for a side-question run. Production leaves this
   * unset so the runtime uses the SDK's own; tests supply a scripted stream.
   */
  createQuery?: ProviderRuntimeContext['createQuery'];
  /** Takes a keep-awake hold for one run; the returned function releases it. */
  holdKeepAwake(): () => void;
};

const defaultDependencies: ProviderRuntimeServiceDependencies = {
  listProviders: () => providerRegistry.listProviders(),
  resolveProvider: (provider) => providerRegistry.resolveProvider(provider),
  resolveProviderSessionId: (sessionId) => sessionsService.resolveProviderSessionId(sessionId),
  resolveResumeModel: (provider, sessionId, requestedModel) =>
    providerModelsService.resolveResumeModel(provider, sessionId, requestedModel),
  getProviderModels: (provider) => providerModelsService.getProviderModels(provider),
  holdKeepAwake: () => keepAwakeService.acquire(),
};

/**
 * Creates the application-facing provider runtime dispatcher.
 *
 * The provider registry owns each concrete runtime. This service supplies the
 * registry-backed model/session lookups at execution time so runtime adapters
 * never import services that resolve back through the registry.
 */
export function createProviderRuntimeService(
  dependencyOverrides: Partial<ProviderRuntimeServiceDependencies> = {},
) {
  const dependencies = { ...defaultDependencies, ...dependencyOverrides };

  const createRuntimeContext = (
    provider: IProvider,
  ): ProviderRuntimeContext => ({
    resolveProviderSessionId: dependencies.resolveProviderSessionId,
    ...(provider.id === 'codex' ? { openImageContext: codexImageProxyService.open, clearImageContext: codexImageContextService.clear } : {}),
    resolveResumeModel: (sessionId, requestedModel) =>
      dependencies.resolveResumeModel(provider.id, sessionId, requestedModel),
    getProviderModels: async () => dependencies.getProviderModels(provider.id),
    normalizeMessage: (raw, sessionId) => provider.sessions.normalizeMessage(raw, sessionId),
    async isProviderInstalled() {
      try {
        return (await provider.auth.getStatus()).installed;
      } catch {
        // Preserve the runtime's original error when installation probing fails.
        return true;
      }
    },
  });

  const run = async (
    providerName: LLMProvider,
    command: string,
    options: AnyRecord,
    writer: ProviderRuntimeWriter,
  ): Promise<unknown> => {
    const provider = dependencies.resolveProvider(providerName);
    // Every run passes through here: chat sends and edits, scheduled messages,
    // the external agent API and commit-message generation. A runtime's
    // promise settles once its work is over, whether it completed, failed or
    // was aborted (Claude's only after the background work it waits for), so
    // the computer is kept awake for exactly that long.
    const releaseKeepAwake = dependencies.holdKeepAwake();
    try {
      return await provider.runtime.run(command, options, writer, createRuntimeContext(provider));
    } finally {
      releaseKeepAwake();
    }
  };

  return {
    run,
    async steer(providerName: LLMProvider, input: ProviderSteerInput): Promise<void> {
      const runtime = dependencies.resolveProvider(providerName).runtime;
      if (!runtime.steer) throw new AppError('This runtime does not support steering.', { code: 'STEER_UNSUPPORTED', statusCode: 409 });
      await runtime.steer(input);
    },
    /** Chat gateway uses Claude's CLI admission separately from native Codex turns. */
    async steerMessage(providerName: LLMProvider, sessionId: string, command: string, options: AnyRecord): Promise<boolean> {
      return Boolean(await dependencies.resolveProvider(providerName).runtime.steerMessage?.(sessionId, command, options));
    },

    hasRuntime(providerName: string): boolean {
      try {
        return Boolean(dependencies.resolveProvider(providerName).runtime);
      } catch {
        return false;
      }
    },

    getRunner(provider: LLMProvider): ProviderRunFunction {
      return (command, options, writer) => run(provider, command, options, writer);
    },

    activeTurnToken(providerName: LLMProvider, sessionId: string): string | null {
      return dependencies.resolveProvider(providerName).runtime.activeTurnToken?.(sessionId) ?? null;
    },

    /** Providers route uses this acknowledged insertion for native async answers, without touching durable queues. */
    async answerAsyncQuestion(sessionId: string, content: string, requestId: string): Promise<void> {
      const session = sessionsService.getSessionDetailsById(sessionId);
      if (session.provider !== 'codex' || session.isArchived) {
        throw new AppError('This session cannot accept a Codex answer.', { code: 'ANSWER_UNSUPPORTED', statusCode: 409 });
      }
      const runtime = dependencies.resolveProvider(session.provider).runtime;
      const token = runtime.activeTurnToken?.(session.sessionId);
      if (!token || !runtime.steer) {
        throw new AppError('The active turn ended. Retry after the session settles.', { code: 'NO_ACTIVE_TURN', statusCode: 409 });
      }
      await runtime.steer({ sessionId: session.sessionId, activeTurnToken: token, content, attachments: [], messageId: requestId });
    },

    async abort(providerName: LLMProvider, sessionId: string): Promise<boolean> {
      return Boolean(await dependencies.resolveProvider(providerName).runtime.abort(sessionId));
    },

    async restart(providerName: LLMProvider): Promise<{ provider: LLMProvider; restarted: true }> {
      const runtime = dependencies.resolveProvider(providerName).runtime;
      if (!runtime.restart) {
        throw new AppError(`${providerName} does not expose a restartable runtime.`, {
          code: 'PROVIDER_RUNTIME_RESTART_UNSUPPORTED',
          statusCode: 409,
        });
      }

      await runtime.restart();
      return { provider: providerName, restarted: true };
    },

    async stopBackgroundTask(providerName: LLMProvider, sessionId: string, taskId: string): Promise<boolean> {
      // A runtime that never holds background work has no task to stop.
      const { runtime } = dependencies.resolveProvider(providerName);
      return Boolean(await runtime.stopBackgroundTask?.(sessionId, taskId));
    },

    hasBackgroundWork(sessionId: string): boolean {
      return dependencies.listProviders().some((provider) =>
        (provider.runtime.listBackgroundWork?.() ?? []).some((entry) => entry.sessionId === sessionId));
    },

    resolveToolApproval(requestId: string, decision: ProviderPermissionDecision): void {
      for (const provider of dependencies.listProviders()) {
        provider.runtime.permissions?.resolve(requestId, decision);
      }
    },

    getPendingApprovalsForSession(sessionId: string): unknown[] {
      return dependencies.listProviders().flatMap(
        (provider) => provider.runtime.permissions?.listPending(sessionId) ?? [],
      );
    },

    async askSideQuestion(
      providerName: LLMProvider,
      request: SideQuestionRequest,
      sink: SideQuestionSink,
    ): Promise<SideQuestionOutcome> {
      try {
        const provider = dependencies.resolveProvider(providerName);
        const context: ProviderRuntimeContext = {
          ...createRuntimeContext(provider),
          createQuery: dependencies.createQuery,
        };

        if (provider.runtime.askSideQuestion) {
          return await provider.runtime.askSideQuestion(request, sink, context);
        }

        // No runtime support: name it and stop, instead of guessing at an answer.
        return { status: 'error', error: `Provider "${providerName}" has no side questions.`, answer: '' };
      } catch (error) {
        return { status: 'error', error: errorMessage(error), answer: '' };
      }
    },
  };
}

export const providerRuntimeService = createProviderRuntimeService();
