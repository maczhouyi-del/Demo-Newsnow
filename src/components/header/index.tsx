import { Link } from "@tanstack/react-router"
import { useIsFetching } from "@tanstack/react-query"
import type { SourceID } from "@shared/types"
import { NavBar } from "../navbar"
import { Menu } from "./menu"
import { currentSourcesAtom, goToTopAtom } from "~/atoms"

const MAIN_SITE_URL = "https://tianyuanai.top/"

function GoTop() {
  const { ok, fn: goToTop } = useAtomValue(goToTopAtom)
  return (
    <button
      type="button"
      title="Go To Top"
      className={$("i-ph:arrow-fat-up-duotone", ok ? "op-50 btn" : "op-0")}
      onClick={goToTop}
    />
  )
}

function Github() {
  return (
    <button type="button" title="Github" className="i-ph:github-logo-duotone btn" onClick={() => window.open(Homepage)} />
  )
}

function Refresh() {
  const currentSources = useAtomValue(currentSourcesAtom)
  const { refresh } = useRefetch()
  const refreshAll = useCallback(() => refresh(...currentSources), [refresh, currentSources])

  const isFetching = useIsFetching({
    predicate: (query) => {
      const [type, id] = query.queryKey as ["source" | "entire", SourceID]
      return (type === "source" && currentSources.includes(id)) || type === "entire"
    },
  })

  return (
    <button
      type="button"
      title="Refresh"
      className={$("i-ph:arrow-counter-clockwise-duotone btn", isFetching && "animate-spin i-ph:circle-dashed-duotone")}
      onClick={refreshAll}
    />
  )
}

function BackToMainSiteButton({ mobile = false }: { mobile?: boolean }) {
  return (
    <a
      href={MAIN_SITE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={$([
        "inline-flex items-center gap-1.5 rounded-full border text-sm font-medium transition-all duration-300",
        "hover:(-translate-y-0.5 shadow-lg color-primary-700 bg-primary-50 border-primary-200)",
        mobile
          ? "md:hidden fixed right-4 bottom-5 z-30 px-3 py-2 bg-white/92 backdrop-blur border-slate-200 color-slate-700 shadow-md"
          : "hidden md:inline-flex px-3 py-1.5 bg-slate-100/80 border-slate-200 color-slate-700",
      ])}
      title="返回主站"
    >
      <span className="i-ph:house-line-duotone text-base" />
      <span>返回主站</span>
    </a>
  )
}

export function Header() {
  return (
    <>
      <span className="flex justify-self-start">
        <Link to="/" className="flex gap-2 items-center">
          <div className="h-10 w-10 bg-cover" title="logo" style={{ backgroundImage: "url(/icon.svg)" }} />
          <span className="text-2xl font-brand line-height-none!">
            <p>News</p>
            <p className="mt--1">
              <span className="color-primary-6">N</span>
              <span>ow</span>
            </p>
          </span>
        </Link>
        <a target="_blank" href={`${Homepage}/releases/tag/v${Version}`} className="btn text-sm ml-1 font-mono">
          {`v${Version}`}
        </a>
      </span>
      <span className="justify-self-center">
        <span className="hidden md:(inline-block)">
          <NavBar />
        </span>
      </span>
      <span className="justify-self-end flex gap-2 items-center">
        <BackToMainSiteButton />
        <span className="flex gap-2 items-center text-xl text-primary-600">
          <GoTop />
          <Refresh />
          <Github />
          <Menu />
        </span>
      </span>
      <BackToMainSiteButton mobile />
    </>
  )
}
