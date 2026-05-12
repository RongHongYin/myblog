import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateSiteSettingsDto } from "./dto/update-site-settings.dto";
import { SITE_STRING_KEYS, type SiteSettingsData, type SiteStringKey } from "./site-settings.schema";
import { deriveDarkTheme, deriveLightTheme, normalizeHex } from "./theme.util";

const DEFAULT_ROW_ID = 1;

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  parseData(raw: unknown): SiteSettingsData {
    const out: SiteSettingsData = {};
    if (!raw || typeof raw !== "object") {
      return out;
    }
    const o = raw as Record<string, unknown>;
    for (const k of SITE_STRING_KEYS) {
      const v = o[k];
      out[k] = typeof v === "string" ? v : null;
    }
    out.backgroundHex = typeof o.backgroundHex === "string" ? o.backgroundHex : null;
    out.textColorHex = typeof o.textColorHex === "string" ? o.textColorHex : null;
    return out;
  }

  async getRaw(): Promise<SiteSettingsData> {
    const row = await this.prisma.siteSettings.upsert({
      where: { id: DEFAULT_ROW_ID },
      create: { id: DEFAULT_ROW_ID, data: {} },
      update: {}
    });
    return this.parseData(row.data);
  }

  async update(payload: UpdateSiteSettingsDto): Promise<SiteSettingsData> {
    const current = await this.getRaw();
    const next: SiteSettingsData = { ...current };

    for (const k of SITE_STRING_KEYS) {
      if (Object.prototype.hasOwnProperty.call(payload, k)) {
        const v = (payload as Record<string, unknown>)[k];
        if (v !== undefined) {
          next[k] = v === null || v === "" ? null : String(v).trim();
        }
      }
    }

    if (payload.backgroundHex !== undefined) {
      next.backgroundHex =
        payload.backgroundHex === null || payload.backgroundHex === ""
          ? null
          : normalizeHex(String(payload.backgroundHex).trim());
    }

    if (payload.textColorHex !== undefined) {
      next.textColorHex =
        payload.textColorHex === null || payload.textColorHex === ""
          ? null
          : normalizeHex(String(payload.textColorHex).trim());
    }

    await this.prisma.siteSettings.upsert({
      where: { id: DEFAULT_ROW_ID },
      create: { id: DEFAULT_ROW_ID, data: next as object },
      update: { data: next as object }
    });

    return next;
  }

  /** 前台：文案 + 由背景色推导的 CSS 变量（浅色 / 深色两套） */
  async getPublicPayload() {
    const s = await this.getRaw();
    const rawSeed = s.backgroundHex || "#ffffff";
    const seed = normalizeHex(rawSeed) || "#ffffff";
    const cssLight = deriveLightTheme(seed, s.textColorHex ?? null);
    const cssDark = deriveDarkTheme(seed, s.textColorHex ?? null);

    const strings = {} as Record<SiteStringKey, string | null>;
    for (const k of SITE_STRING_KEYS) {
      strings[k] = s[k] ?? null;
    }

    return {
      strings,
      cssLight,
      cssDark,
      backgroundHex: s.backgroundHex ?? null,
      textColorHex: s.textColorHex ?? null
    };
  }
}
