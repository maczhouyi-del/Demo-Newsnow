import { sources } from "./sources"
import { typeSafeObjectEntries, typeSafeObjectFromEntries } from "./type.util"
import type { ColumnID, HiddenColumnID, Metadata, SourceID } from "./types"

export const columns = {
  china: {
    zh: "国内",
  },
  world: {
    zh: "国际",
  },
  tech: {
    zh: "科技",
  },
  finance: {
    zh: "财经",
  },
  focus: {
    zh: "关注",
  },
  realtime: {
    zh: "实时",
  },
  hottest: {
    zh: "最热",
  },
} as const

export const fixedColumnIds = ["focus", "hottest", "realtime"] as const satisfies Partial<ColumnID>[]
export const hiddenColumns = Object.keys(columns).filter(id => !fixedColumnIds.includes(id as any)) as HiddenColumnID[]

function getSourceIds(predicate: (source: (typeof sources)[SourceID]) => boolean): SourceID[] {
  return typeSafeObjectEntries(sources)
    .filter(([, source]) => predicate(source))
    .map(([id]) => id as SourceID)
}

export const metadata: Metadata = typeSafeObjectFromEntries(typeSafeObjectEntries(columns).map(([k, v]) => {
  switch (k) {
    case "focus":
      return [k, {
        name: v.zh,
        sources: [] as SourceID[],
      }]
    case "hottest":
      return [k, {
        name: v.zh,
        sources: getSourceIds(source => source.type === "hottest" && !source.redirect),
      }]
    case "realtime":
      return [k, {
        name: v.zh,
        sources: getSourceIds(source => source.type === "realtime" && !source.redirect),
      }]
    default:
      return [k, {
        name: v.zh,
        sources: getSourceIds(source => source.column === k && !source.redirect),
      }]
  }
}))
