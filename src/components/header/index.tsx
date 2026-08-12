import { Link } from "@tanstack/react-router"
import { NavBar } from "../navbar"
import { Menu } from "./menu"
import { goToTopAtom } from "~/atoms"

const MAIN_SITE_URL = "https://tianyuanai.top/"

function GoTop() {
  const { ok, fn: goToTop } = useAtomValue(goToTopAtom)
  return (
    <button
      type="button"
      title="Go To Top"
      aria-label="返回顶部"
      className={$("hidden md:inline-flex i-ph:arrow-fat-up-duotone", ok ? "op-50 btn" : "op-0")}
      onClick={goToTop}
    />
  )
}

function Github() {
  return (
    <a
      href={Homepage}
      target="_blank"
      rel="noopener noreferrer"
      title="查看 GitHub 仓库"
      aria-label="查看 GitHub 仓库"
      className="hidden md:inline-flex i-ph:github-logo-duotone btn"
    />
  )
}

function BackToMainSiteButton() {
  return (
    <a
      href={MAIN_SITE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={$([
        "inline-flex h-10 w-10 md:(h-auto w-auto px-3 py-2) items-center justify-center gap-1.5 rounded-full border text-sm font-medium transition-all duration-300",
        "bg-slate-100/80 border-slate-200 color-slate-700",
        "hover:(-translate-y-0.5 shadow-lg color-primary-700 bg-primary-50 border-primary-200)",
      ])}
      title="返回主站"
      aria-label="返回主站"
    >
      <span className="i-ph:house-line-duotone text-base" />
      <span className="hidden md:inline">返回主站</span>
    </a>
  )
}

export function Header() {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 md:gap-5 w-full">
      <div className="flex min-w-0 items-center">
        <Link to="/" aria-label="NewsNow 首页" className="flex gap-2 items-center">
          <img src="/icon.svg?v=2" alt="" className="h-10 w-10" />
          <span className="text-2xl font-brand line-height-none!" aria-hidden="true">
            <span className="block">News</span>
            <span className="block mt--1">
              <span className="color-primary-6">N</span>
              <span>ow</span>
            </span>
          </span>
        </Link>
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={Homepage}
          aria-label={`在 GitHub 查看 NewsNow v${Version}`}
          className="hidden sm:inline-flex btn text-sm ml-1 font-mono"
        >
          {`v${Version}`}
        </a>
      </div>
      <div className="hidden md:flex justify-center min-w-0">
        <NavBar />
      </div>
      <div className="justify-self-end flex gap-2 items-center">
        <BackToMainSiteButton />
        <span className="flex gap-3 items-center text-xl text-primary-600">
          <GoTop />
          <Github />
          <Menu />
        </span>
      </div>
    </div>
  )
}
