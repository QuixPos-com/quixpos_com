import type { DashfrontEmbedConfig, Disposable } from './types'

export interface DashfrontEmbedHandle {
  navigate?: (path: string) => void
  unmount?: () => void
  getRouter?: () => unknown
  getConfig?: () => unknown
}

export interface DashfrontEmbedOptions {
  apiPath: string
  basePath?: string
  routerMode?: 'browser' | 'memory' | 'hash'
  initialPath?: string
  assetBase?: string
  shadowDom?: boolean
  height?: string
}

type DashfrontMountFn = (
  target: string | HTMLElement,
  options: DashfrontEmbedOptions,
) => DashfrontEmbedHandle

interface DashfrontModuleExports {
  mountDashfront?: DashfrontMountFn
  mount?: DashfrontMountFn
  default?: {
    mountDashfront?: DashfrontMountFn
    mount?: DashfrontMountFn
  }
}

declare global {
  interface Window {
    Dashfront?: {
      mount?: DashfrontMountFn
      mountDashfront?: DashfrontMountFn
    }
  }
}

export interface DashfrontEmbedController extends Disposable {
  rootEl: HTMLDivElement
  mount: () => Promise<void>
  reload: () => Promise<void>
  unmount: () => void
  isMounted: () => boolean
}

const moduleCache = new Map<string, Promise<DashfrontMountFn>>()

function resolveMountFn(mod: DashfrontModuleExports | null | undefined): DashfrontMountFn | null {
  const fromMod =
    mod?.mountDashfront ??
    mod?.mount ??
    mod?.default?.mountDashfront ??
    mod?.default?.mount
  if (typeof fromMod === 'function') return fromMod
  if (typeof window !== 'undefined') {
    const fromWin = window.Dashfront?.mountDashfront ?? window.Dashfront?.mount
    if (typeof fromWin === 'function') return fromWin
  }
  return null
}

function loadDashfrontMount(scriptUrl: string): Promise<DashfrontMountFn> {
  const cached = moduleCache.get(scriptUrl)
  if (cached) return cached

  const pending = import(/* @vite-ignore */ scriptUrl)
    .then((mod: DashfrontModuleExports) => {
      const mountFn = resolveMountFn(mod)
      if (!mountFn) {
        throw new Error(
          `mountDashfront export not found in ${scriptUrl}`,
        )
      }
      return mountFn
    })
    .catch((err) => {
      // Allow retrying on subsequent reload/mount attempts after a transient error
      moduleCache.delete(scriptUrl)
      throw err
    })

  moduleCache.set(scriptUrl, pending)
  return pending
}

export function createDashfrontEmbedController(
  config: DashfrontEmbedConfig,
  callbacks?: {
    onMounted?: () => void
  },
): DashfrontEmbedController {
  const containerId = config.containerId ?? 'dashfront-app'

  const rootEl = document.createElement('div')
  rootEl.className = 'tablet-screen-embed'

  const statusEl = document.createElement('div')
  statusEl.className = 'tablet-screen-embed-status'
  rootEl.appendChild(statusEl)

  let mountEl: HTMLDivElement | null = null
  let handle: DashfrontEmbedHandle | null = null
  let disposed = false
  let mountGen = 0

  const hideStatus = () => {
    statusEl.classList.remove('is-visible', 'is-error')
    statusEl.innerHTML = ''
  }

  const showLoading = () => {
    statusEl.classList.add('is-visible')
    statusEl.classList.remove('is-error')
    statusEl.innerHTML = ''

    const spinner = document.createElement('div')
    spinner.className = 'tablet-screen-embed-spinner'
    statusEl.appendChild(spinner)

    const label = document.createElement('div')
    label.className = 'tablet-screen-embed-label'
    label.textContent = 'Artikelverwaltung wird geladen …'
    statusEl.appendChild(label)
  }

  const showError = (err: unknown) => {
    const message =
      err instanceof Error ? err.message : String(err ?? 'Unbekannter Fehler')
    statusEl.classList.add('is-visible', 'is-error')
    statusEl.innerHTML = ''

    const title = document.createElement('div')
    title.className = 'tablet-screen-embed-error-title'
    title.textContent = 'Büro-App konnte nicht geladen werden'
    statusEl.appendChild(title)

    const detail = document.createElement('div')
    detail.className = 'tablet-screen-embed-error-detail'
    detail.textContent = `${config.scriptUrl}\n${message}`
    statusEl.appendChild(detail)

    const retryBtn = document.createElement('button')
    retryBtn.type = 'button'
    retryBtn.className = 'tablet-screen-embed-retry'
    retryBtn.textContent = 'Erneut versuchen'
    retryBtn.addEventListener('click', () => {
      void mount()
    })
    statusEl.appendChild(retryBtn)
  }

  const teardownMountedApp = () => {
    if (handle) {
      try {
        handle.unmount?.()
      } catch (err) {
        console.warn('[scene3d] dashfront unmount failed', err)
      }
      handle = null
    }
    if (mountEl) {
      mountEl.remove()
      mountEl = null
    }
  }

  const unmount = () => {
    mountGen += 1
    teardownMountedApp()
    hideStatus()
  }

  const mount = async () => {
    if (disposed) return
    const gen = ++mountGen
    teardownMountedApp()
    showLoading()

    try {
      const mountDashfront = await loadDashfrontMount(config.scriptUrl)
      if (disposed || gen !== mountGen) return

      // Wait briefly until CSS3DRenderer has attached rootEl to the live document
      if (!rootEl.isConnected) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
        if (disposed || gen !== mountGen) return
      }

      // Fresh mount host element guarantees Shadow DOM attachShadow succeeds on remount/reload
      const nextMountEl = document.createElement('div')
      nextMountEl.id = containerId
      nextMountEl.className = 'tablet-screen-embed-mount'
      rootEl.insertBefore(nextMountEl, statusEl)
      mountEl = nextMountEl

      const options: DashfrontEmbedOptions = {
        apiPath: config.apiPath,
        routerMode: config.routerMode ?? 'memory',
        shadowDom: config.shadowDom ?? true,
        height: '100%',
        ...(config.assetBase ? { assetBase: config.assetBase } : {}),
        ...(config.initialPath ? { initialPath: config.initialPath } : {}),
      }

      handle = mountDashfront(`#${containerId}`, options)
      hideStatus()
      callbacks?.onMounted?.()
    } catch (err) {
      if (disposed || gen !== mountGen) return
      console.error('[scene3d] Failed to load Dashfront embed:', err)
      teardownMountedApp()
      showError(err)
    }
  }

  const reload = async () => {
    if (disposed) return
    await mount()
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    unmount()
  }

  return {
    rootEl,
    mount,
    reload,
    unmount,
    isMounted: () => handle !== null,
    dispose,
  }
}
