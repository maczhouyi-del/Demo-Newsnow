import { motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"

// function ThemeToggle() {
//   const { isDark, toggleDark } = useDark()
//   return (
//     <li onClick={toggleDark} className="cursor-pointer [&_*]:cursor-pointer transition-all">
//       <span className={$("inline-block", isDark ? "i-ph-moon-stars-duotone" : "i-ph-sun-dim-duotone")} />
//       <span>
//         {isDark ? "浅色模式" : "深色模式"}
//       </span>
//     </li>
//   )
// }

export function Menu() {
  const { loggedIn, login, logout, userInfo, enableLogin } = useLogin()
  const [shown, show] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) show(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") show(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative flex items-center"
      onMouseEnter={() => show(true)}
      onMouseLeave={() => show(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) show(false)
      }}
    >
      <span className="flex items-center">
        {
          enableLogin && loggedIn && userInfo.avatar
            ? (
                <button
                  type="button"
                  className="h-10 w-10 rounded-full bg-cover"
                  aria-label="打开用户菜单"
                  aria-haspopup="menu"
                  aria-expanded={shown}
                  onClick={() => show(value => !value)}
                  style={
                    {
                      backgroundImage: `url(${userInfo.avatar}&s=24)`,
                    }
                  }
                >
                </button>
              )
            : (
                <button
                  type="button"
                  className="btn h-10 w-10 i-si:more-muted-horiz-circle-duotone"
                  aria-label="打开更多菜单"
                  aria-haspopup="menu"
                  aria-expanded={shown}
                  onClick={() => show(value => !value)}
                />
              )
        }
      </span>
      {shown && (
        <div className="absolute right-0 z-99 bg-transparent pt-3 top-5">
          <motion.div
            id="dropdown-menu"
            role="menu"
            aria-label="更多操作"
            className={$([
              "w-200px",
              "bg-white/90 backdrop-blur-5 rounded-lg shadow-xl ring-1 ring-slate-200/70",
            ])}
            initial={{
              scale: 0.9,
            }}
            animate={{
              scale: 1,
            }}
          >
            <ul className="bg-white/95 backdrop-blur-md p-2 rounded-lg color-base text-sm">
              {enableLogin && (loggedIn
                ? (
                    <li>
                      <button type="button" role="menuitem" onClick={logout} className="w-full flex items-center gap-2 p-2 text-left">
                        <span className="i-ph:sign-out-duotone inline-block" />
                        <span>退出登录</span>
                      </button>
                    </li>
                  )
                : (
                    <li>
                      <button type="button" role="menuitem" onClick={login} className="w-full flex items-center gap-2 p-2 text-left">
                        <span className="i-ph:sign-in-duotone inline-block" />
                        <span>GitHub 账号登录</span>
                      </button>
                    </li>
                  ))}
              <li>
                <a role="menuitem" href={Homepage} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2">
                  <span className="i-ph:github-logo-duotone inline-block" />
                  <span>查看项目仓库</span>
                </a>
              </li>
              <li>
                <a role="menuitem" href="https://github.com/ourongxing/newsnow" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2">
                  <span className="i-ph:git-fork-duotone inline-block" />
                  <span>原始开源项目</span>
                </a>
              </li>
            </ul>
          </motion.div>
        </div>
      )}
    </div>
  )
}
