import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import TOML from '@iarna/toml';

import { CodexProviderAuth } from '@/modules/providers/list/codex/codex-auth.provider.js';
import { resolveCodexCommandLine } from '@/modules/providers/list/codex/codex-cli.js';
import { bedrockModelsService } from '@/modules/providers/services/bedrock-models.service.js';
import type { IProviderModels } from '@/shared/interfaces.js';
import type {
  BedrockTarget,
  ProviderCurrentActiveModel,
  ProviderModelOption,
  ProviderModelsDefinition,
} from '@/shared/types.js';
import {
  buildDefaultProviderCurrentActiveModel,
  formatBedrockGeography,
  readObjectRecord,
  readOptionalString,
} from '@/shared/utils.js';

/** Curated Codex catalog shipped as immutable CloudCLI defaults. */
export const CODEX_PREDEFINED_MODELS: ProviderModelsDefinition = {
  // Chats run the bundled `@openai/codex` CLI (or the user's own Codex when it
  // is newer), which takes model metadata from its own bundled catalog
  // (`codex debug models --bundled`), from a slug-prefix match against that
  // catalog, or (signed in to ChatGPT) from OpenAI's remote catalog; anything
  // else runs on fallback metadata. So every entry must be one of the bundled
  // catalog's exact slugs, which codex-models.test.ts checks.
  OPTIONS: [
    {
      value: 'gpt-6-astra',
      label: 'GPT-6 Astra',
      description: 'Our most capable model for complex, demanding work.',
      effort: {
        default: 'low',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
          { value: 'ultra' },
        ],
      },
    },
    {
      value: 'gpt-6.1-sol',
      label: 'GPT-6.1 Sol',
      description: 'Latest workhorse model for coding and everyday work.',
      effort: {
        default: 'low',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
          { value: 'ultra' },
        ],
      },
    },
    {
      value: 'gpt-6.1-terra',
      label: 'GPT-6.1 Terra',
      description: 'Balanced agentic coding model for everyday work.',
      effort: {
        default: 'low',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
          { value: 'ultra' },
        ],
      },
    },
    {
      value: 'gpt-6-sol',
      label: 'GPT-6 Sol',
      description: 'Workhorse model for coding and everyday work.',
      effort: {
        default: 'medium',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
          { value: 'ultra' },
        ],
      },
    },
    {
      value: 'gpt-6-luna',
      label: 'GPT-6 Luna',
      description: 'Fast and affordable model for easier tasks.',
      effort: {
        default: 'medium',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
        ],
      },
    },
    {
      value: 'gpt-5.6-sol',
      label: 'GPT-5.6 Sol',
      description: 'Latest frontier agentic coding model.',
      effort: {
        default: 'low',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
          { value: 'ultra' },
        ],
      },
    },
    {
      value: 'gpt-5.6-terra',
      label: 'GPT-5.6 Terra',
      description: 'Balanced agentic coding model for everyday work.',
      effort: {
        default: 'medium',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
          { value: 'ultra' },
        ],
      },
    },
    {
      value: 'gpt-5.6-luna',
      label: 'GPT-5.6 Luna',
      description: 'Fast and affordable agentic coding model.',
      effort: {
        default: 'medium',
        values: [
          { value: 'low' },
          { value: 'medium' },
          { value: 'high' },
          { value: 'xhigh' },
          { value: 'max' },
        ],
      },
    },
    {
      value: 'gpt-5.5',
      label: 'GPT-5.5',
      description: 'Frontier model for complex coding, research, and real-world work.',
      effort: {
        default: 'medium',
        values: [{ value: 'low' }, { value: 'medium' }, { value: 'high' }, { value: 'xhigh' }],
      },
    },
  ],
  DEFAULT: 'gpt-5.6-sol',
};

const codexConfigPath = () => path.join(readOptionalString(process.env.CODEX_HOME) ?? path.join(os.homedir(), '.codex'), 'config.toml');

const CODEX_CLI_CATALOG_TIMEOUT_MS = 30_000;
// The catalog holds each model's base instructions and runs to several hundred kilobytes.
const CODEX_CLI_CATALOG_MAX_BYTES = 64 * 1024 * 1024;

/**
 * Asks the Codex CLI for its model catalog, as parsed JSON. Under a Bedrock
 * model provider the CLI answers with the ids that provider takes. It reads
 * them from a table it ships: the answer is the same in every Region and for
 * every account, and says nothing about what Bedrock has.
 */
const readCodexCliCatalog = (): Promise<unknown> => new Promise((resolve, reject) => {
  const [command, ...args] = resolveCodexCommandLine();

  const child = execFile(
    command,
    [...args, 'debug', 'models'],
    {
      cwd: os.homedir(),
      timeout: CODEX_CLI_CATALOG_TIMEOUT_MS,
      maxBuffer: CODEX_CLI_CATALOG_MAX_BYTES,
    },
    (error, stdout) => {
      if (error) {
        reject(new Error(`The Codex CLI could not list its models: ${error.message.split('\n')[0]}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        reject(new Error('The Codex CLI printed a model list that is not JSON.'));
      }
    },
  );
  child.stdin?.end();
});

/**
 * Maps the Codex CLI's catalog to model options, keeping the models Bedrock
 * reports as available. `availableIds` is null when Bedrock could not be
 * asked, and every model the CLI lists is then kept.
 *
 * Label and description come from the built-in catalog's row of the same
 * model, where it has one. The label of an inference profile names its
 * geography. The effort levels are the CLI's own.
 */
const buildCodexBedrockModelOptions = (
  cliCatalog: unknown,
  availableIds: Set<string> | null,
): ProviderModelOption[] => {
  const models: unknown = readObjectRecord(cliCatalog)?.models;
  const options: ProviderModelOption[] = [];
  for (const entry of Array.isArray(models) ? models : []) {
    const model = readObjectRecord(entry);
    const id = readOptionalString(model?.slug);
    if (!id || model?.visibility !== 'list' || (availableIds && !availableIds.has(id))) {
      continue;
    }

    // `openai.gpt-6-sol` and `us.openai.gpt-6-sol` are both the built-in `gpt-6-sol`.
    const vendorIndex = id.indexOf('openai.');
    const builtInId = vendorIndex === -1 ? id : id.slice(vendorIndex + 'openai.'.length);
    const builtIn = CODEX_PREDEFINED_MODELS.OPTIONS.find((option) => option.value === builtInId);
    const label = builtIn?.label ?? readOptionalString(model?.display_name) ?? id;
    const geography = formatBedrockGeography(id, 'openai');
    const description = builtIn?.description ?? readOptionalString(model?.description);
    const effortLevels: unknown = model?.supported_reasoning_levels;
    const effortValues = (Array.isArray(effortLevels) ? effortLevels : [])
      .map((level) => readOptionalString(readObjectRecord(level)?.effort))
      .filter((value): value is string => Boolean(value));
    const defaultEffort = readOptionalString(model?.default_reasoning_level);
    options.push({
      value: id,
      label: geography ? `${label} (${geography})` : label,
      ...(description ? { description } : {}),
      ...(effortValues.length > 0
        ? {
          effort: {
            ...(defaultEffort ? { default: defaultEffort } : {}),
            values: effortValues.map((value) => ({ value })),
          },
        }
        : {}),
    });
  }
  return options;
};

/** Configuration and injectable dependencies for the Bedrock and gateway catalogs. */
type CodexProviderModelsDependencies = {
  configPath?: string;
  fetch?: typeof fetch;
  now?: () => number;
  readBedrockTarget?: () => Promise<BedrockTarget | null>;
  loadBedrockCatalog?: typeof bedrockModelsService.loadCatalog;
  readCliCatalog?: () => Promise<unknown>;
  readConfiguredModel?: () => Promise<string | undefined>;
};

/** The `model` of ~/.codex/config.toml, which the CLI runs when a chat names none. */
const readCodexConfiguredModel = async (configPath = codexConfigPath()): Promise<string | undefined> => {
  try {
    const raw = await readFile(configPath, 'utf8');
    return readOptionalString(readObjectRecord(TOML.parse(raw))?.model);
  } catch {
    return undefined;
  }
};

/** Provider registry model adapter for Codex predefined models and active config. */
export class CodexProviderModels implements IProviderModels {
  private discovery?: {
    key: string;
    catalog: ProviderModelsDefinition;
    expiresAt: number;
    pending?: Promise<ProviderModelsDefinition>;
  };

  private readonly readBedrockTarget: () => Promise<BedrockTarget | null>;
  private readonly loadBedrockCatalog: typeof bedrockModelsService.loadCatalog;
  private readonly readCliCatalog: () => Promise<unknown>;
  private readonly readConfiguredModel: () => Promise<string | undefined>;

  constructor(private readonly options: CodexProviderModelsDependencies = {}) {
    this.readBedrockTarget = options.readBedrockTarget
      ?? (() => new CodexProviderAuth().readBedrockTarget(options.configPath));
    this.loadBedrockCatalog = options.loadBedrockCatalog ?? bedrockModelsService.loadCatalog;
    this.readCliCatalog = options.readCliCatalog ?? readCodexCliCatalog;
    this.readConfiguredModel = options.readConfiguredModel ?? (() => readCodexConfiguredModel(options.configPath));
  }

  async getSupportedModels(): Promise<ProviderModelsDefinition> {
    return this.readCatalog(false);
  }

  /** Lists Amazon Bedrock's models again and returns the catalog built from them. */
  async refreshSupportedModels(): Promise<ProviderModelsDefinition> {
    return this.readCatalog(true);
  }

  /**
   * The configured gateway or built-in catalog, or while config.toml selects a Bedrock model
   * provider the models the CLI lists for that provider and Bedrock reports
   * as available. The built-in ids are OpenAI's own and Bedrock takes none of
   * them. They stand in only when the CLI cannot list its models at all.
   */
  private async readCatalog(refresh: boolean): Promise<ProviderModelsDefinition> {
    const target = await this.readBedrockTarget();
    if (!target) {
      return this.readGatewayCatalog();
    }

    const { options, source } = await this.loadBedrockCatalog({
      provider: 'codex',
      target,
      refresh,
      build: async (bedrock) => {
        const cliCatalog = await this.readCliCatalog();
        try {
          const availableIds = target.endpoint === 'mantle'
            ? await bedrock.listMantleModelIds()
            : (await bedrock.listInferenceProfiles()).map((profile) => profile.id);
          return { options: buildCodexBedrockModelOptions(cliCatalog, new Set(availableIds)) };
        } catch (error) {
          // The CLI's list still names ids its Bedrock provider takes.
          return {
            options: buildCodexBedrockModelOptions(cliCatalog, null),
            error: error instanceof Error ? error.message : String(error),
          };
        }
      },
    });
    if (!options) {
      return { ...CODEX_PREDEFINED_MODELS, BEDROCK: source };
    }

    const configuredModel = await this.readConfiguredModel();
    return {
      OPTIONS: options,
      DEFAULT: options.find((option) => option.value === configuredModel)?.value ?? options[0].value,
      BEDROCK: source,
    };
  }

  /** Reads the configured gateway catalog and retains the last good result during an outage. */
  private async readGatewayCatalog(): Promise<ProviderModelsDefinition> {
    const configPath = this.options.configPath ?? codexConfigPath();
    try {
      const config = readObjectRecord(TOML.parse(await readFile(configPath, 'utf8')));
      const providerId = readOptionalString(config?.model_provider);
      const providers = readObjectRecord(config?.model_providers);
      const provider = providerId ? readObjectRecord(providers?.[providerId]) : null;
      const baseUrl = readOptionalString(provider?.base_url);
      // Default OpenAI/ChatGPT installations retain the shipped catalog. Only
      // discover through the gateway explicitly selected by this computer.
      if (!baseUrl) return CODEX_PREDEFINED_MODELS;
      const url = new URL(baseUrl.replace(/\/$/, '') + '/models');
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
        return CODEX_PREDEFINED_MODELS;
      }
      // CPA's Codex-compatible catalog includes display names and reasoning
      // metadata. Standard OpenAI-compatible gateways may still return `data`.
      url.searchParams.set('client_version', 'cpa');
      let token = readOptionalString(provider?.experimental_bearer_token);
      const envKey = readOptionalString(provider?.env_key);
      if (!token && envKey) {
        token = readOptionalString(process.env[envKey]);
        if (!token) return CODEX_PREDEFINED_MODELS;
      }
      if (!token && provider?.requires_openai_auth === true) {
        const auth = readObjectRecord(JSON.parse(await readFile(path.join(path.dirname(configPath), 'auth.json'), 'utf8')));
        token = readOptionalString(auth?.OPENAI_API_KEY);
        // Never send ChatGPT OAuth credentials to a configured third party.
        if (!token) return CODEX_PREDEFINED_MODELS;
      }
      const key = createHash('sha256').update(url.href).update('\0').update(token ?? '').digest('hex');
      const now = this.options.now ?? Date.now;
      let state = this.discovery;
      if (!state || state.key !== key) {
        state = { key, catalog: CODEX_PREDEFINED_MODELS, expiresAt: 0 };
        this.discovery = state;
      }
      if (state.pending) return state.pending;
      if (now() < state.expiresAt) return state.catalog;
      const current = state;
      current.pending = Promise.resolve().then(async () => {
        try {
          const response = await (this.options.fetch ?? fetch)(url, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            signal: AbortSignal.timeout(5000),
            redirect: 'error',
          });
          if (!response.ok || !response.body) throw new Error('Model discovery failed');
          const reader = response.body.getReader();
          const chunks: Uint8Array[] = [];
          let length = 0;
          try {
            while (true) {
              const chunk = await reader.read();
              if (chunk.done) break;
              length += chunk.value.length;
              if (length > 8 * 1024 * 1024) throw new Error('Model catalog too large');
              chunks.push(chunk.value);
            }
          } finally {
            await reader.cancel();
          }
          const body = readObjectRecord(JSON.parse(Buffer.concat(chunks).toString('utf8')));
          const entries = Array.isArray(body?.models) ? body.models : body?.data;
          if (!Array.isArray(entries)) throw new Error('Invalid model catalog');
          const options = new Map<string, ProviderModelOption>();
          // Keep known metadata and existing choices; additions from the gateway
          // have no guessed reasoning levels. Manual rows override them later.
          for (const option of CODEX_PREDEFINED_MODELS.OPTIONS) options.set(option.value, option);
          let hasSupportedModel = false;
          for (const entry of entries) {
            const row = readObjectRecord(entry);
            const id = readOptionalString(row?.slug) ?? readOptionalString(row?.id);
            if (!id || row?.visibility === 'hide' || id === 'codex-auto-review' || id.length > 200 || !/^(?:gpt-|o[1-9](?:-|$)|codex-)/i.test(id)
              || /(?:image|audio|realtime|transcribe|tts|embedding|search|moderation)/i.test(id)) continue;
            hasSupportedModel = true;
            const known = options.get(id);
            const levels = new Map<string, { value: string; description?: string }>();
            if (Array.isArray(row?.supported_reasoning_levels)) {
              for (const rawLevel of row.supported_reasoning_levels) {
                const level = readObjectRecord(rawLevel);
                const value = readOptionalString(level?.effort);
                if (!value || !['low', 'medium', 'high', 'xhigh', 'max', 'ultra'].includes(value)) continue;
                const description = readOptionalString(level?.description);
                levels.set(value, { value, ...(description ? { description } : {}) });
              }
            }
            const defaultLevel = readOptionalString(row?.default_reasoning_level);
            options.set(id, {
              ...(known ?? { value: id, label: id, description: 'Configured gateway' }),
              label: readOptionalString(row?.display_name) ?? known?.label ?? id,
              isDiscovered: true,
              ...(levels.size ? { effort: {
                values: [...levels.values()],
                ...(defaultLevel && levels.has(defaultLevel) ? { default: defaultLevel } : {}),
              } } : {}),
            });
          }
          if (!hasSupportedModel) {
            throw new Error('Empty model catalog');
          }
          current.catalog = { OPTIONS: [...options.values()], DEFAULT: CODEX_PREDEFINED_MODELS.DEFAULT };
          current.expiresAt = now() + 60_000;
        } catch {
          // Retry only on demand after a bounded cooldown, retaining the last
          // successful catalog. Never log URLs, response bodies or credentials.
          current.expiresAt = now() + 30_000;
        } finally {
          current.pending = undefined;
        }
        return current.catalog;
      });
      return current.pending;
    } catch {
      return CODEX_PREDEFINED_MODELS;
    }
  }

  async getCurrentActiveModel(): Promise<ProviderCurrentActiveModel> {
    const model = await this.readConfiguredModel();
    return model ? { model } : buildDefaultProviderCurrentActiveModel(await this.getSupportedModels());
  }
}
