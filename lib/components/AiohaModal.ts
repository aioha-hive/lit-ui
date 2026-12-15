import { LitElement, html } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { consume, provide } from '@lit/context'
import { type AiohaProvider, AiohaCtx, UserCtx, OtherUsersCtx } from '@aioha/providers/lit'
import type { Aioha, PersistentLoginProvs, Providers } from '@aioha/aioha'
import type { DiscoverOptions, LoginOptions, LoginResult } from '@aioha/aioha/build/types.js'
import { styles } from '../styles.js'
import { defaultMessages, MessagesCtx, type Messages } from '../i18n.js'
import type { Arrangement } from './login/ProviderSelection.js'
import { colorSchemeClass, type ColorScheme } from '../color-scheme.js'
import './LoginModal.js'
import './UserModal.js'
import './SwitchUserModal.js'

const MODAL_EXIT_MS = 100

const modalExitMs = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : MODAL_EXIT_MS

@customElement('aioha-modal')
export class AiohaModal extends LitElement {
  @property({ type: Boolean })
  displayed = false

  @property({ type: Boolean })
  lightMode = false

  @property({ type: String })
  colorScheme?: ColorScheme

  @property({ type: String })
  loginTitle?: string

  @property({ type: String })
  loginHelpUrl?: string

  @property({ attribute: false })
  loginOptions!: LoginOptions

  @property({ attribute: false })
  discOptions?: DiscoverOptions

  @property({ attribute: false })
  forceShowProviders: Providers[] = []

  @property({ type: String })
  arrangement: Arrangement = 'list'

  @property({ type: String })
  imageServer = 'https://images.hive.blog'

  @property({ type: String })
  explorerUrl = 'https://hivehub.dev'

  @property({ type: String })
  language = 'en'

  @property({ type: String })
  direction: 'ltr' | 'rtl' | 'auto' = 'auto'

  @property({ attribute: false })
  messages?: Messages

  @property({ attribute: false })
  onLogin?: (result: LoginResult) => any

  @property({ attribute: false })
  onClose?: () => any

  @consume({ context: AiohaCtx })
  private _aioha!: Aioha

  @consume({ context: UserCtx, subscribe: true })
  private _user?: string

  @consume({ context: OtherUsersCtx, subscribe: true })
  private _otherUsers!: PersistentLoginProvs

  @provide({ context: MessagesCtx })
  private _messages: Messages = defaultMessages

  private _unsubscribe?: () => void

  @state()
  private _switchingUser = false

  @state()
  private _addingAcc = false

  @state()
  private _viewDirection: 'forward' | 'back' = 'forward'

  @state()
  private _visible = false

  private _hideTimer?: ReturnType<typeof setTimeout>

  connectedCallback() {
    super.connectedCallback()
    this._messages = this.messages ?? defaultMessages
    this._messages.setLocale(this.language)
    this._unsubscribe = this._messages.subscribe(() => this.requestUpdate())
    const isInactive = Object.keys(this._otherUsers).length > 0 && !this._aioha.isLoggedIn()
    this._switchingUser = isInactive
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._unsubscribe?.()
    this._clearHideTimer()
  }

  protected willUpdate(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('displayed') && this.displayed) {
      this._visible = true
      this._clearHideTimer()
    }
  }

  updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('messages')) {
      this._unsubscribe?.()
      this._messages = this.messages ?? defaultMessages
      this._messages.setLocale(this.language)
      this._unsubscribe = this._messages.subscribe(() => this.requestUpdate())
    }
    if (changedProperties.has('language')) {
      this._messages.setLocale(this.language)
      this.requestUpdate()
    }
    if (changedProperties.has('displayed') && !this.displayed && this._visible) {
      this._hideTimer = setTimeout(() => {
        this._hideTimer = undefined
        this._visible = false
      }, modalExitMs())
    }
  }

  private _clearHideTimer() {
    if (this._hideTimer !== undefined) {
      clearTimeout(this._hideTimer)
      this._hideTimer = undefined
    }
  }

  get _isInactive() {
    return Object.keys(this._otherUsers).length > 0 && !this._aioha.isLoggedIn()
  }

  private _onClose = () => {
    if (typeof this.onClose === 'function') {
      this.onClose()
    } else {
      this.displayed = false
    }
  }

  private _handleModalMouseDown(e: MouseEvent) {
    e.stopPropagation()
  }

  private _handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      this._onClose()
    }
  }

  private _handleSelectUser = (newUser: string) => {
    if (newUser !== this._user) {
      this._aioha.switchUser(newUser)
    }
    this._viewDirection = 'back'
    this._switchingUser = false
  }

  private _handleLogin = (result: LoginResult) => {
    this._viewDirection = 'forward'
    this._addingAcc = false
    this._switchingUser = false
    if (typeof this.onLogin === 'function') {
      this.onLogin(result)
    }
  }

  private _resolvedDir(): 'ltr' | 'rtl' {
    if (this.direction === 'ltr' || this.direction === 'rtl') return this.direction
    if (typeof document !== 'undefined' && document.dir === 'rtl') return 'rtl'
    return this._messages.getDir()
  }

  render() {
    if (!this.displayed && !this._visible) {
      return html``
    }
    const closing = !this.displayed
    const viewDirClass = this._viewDirection === 'back' ? 'is-back' : ''
    const schemeClass = colorSchemeClass(this.colorScheme)

    return html`
      <div
        class="${!this.lightMode ? 'dark' : ''}${schemeClass ? ` ${schemeClass}` : ''}"
        dir="${this._resolvedDir()}"
        data-color-scheme="${this.colorScheme ?? 'default'}"
      >
        <div
          id="aioha-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aioha-modal-title"
          class="aioha-modal-overlay overflow-y-auto overflow-x-hidden fixed inset-0 z-50 flex justify-center items-center w-full h-dvh bg-black/50 backdrop-blur-sm ${closing
            ? 'is-closing'
            : ''}"
          @mousedown="${this._onClose}"
          @keydown="${this._handleKeyDown}"
        >
          <div class="relative w-full p-4 max-w-md md:has-[.aioha-provider-grid]:max-w-xl">
            <div
              class="aioha-modal-panel relative w-full min-w-0 max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-xl ring-1 ring-black/5 dark:bg-gray-700 dark:ring-white/10 ${closing
                ? 'is-closing'
                : ''}"
              @mousedown="${this._handleModalMouseDown}"
            >
              ${this._aioha.isLoggedIn() || Object.keys(this._otherUsers).length > 0
                ? this._switchingUser
                  ? !this._addingAcc
                    ? html`
                        <div class="aioha-view ${viewDirClass}">
                          <switch-user-modal
                            .onClose="${this._onClose}"
                            .onSelect="${this._handleSelectUser}"
                            .onAddAcc="${() => {
                              this._viewDirection = 'forward'
                              this._addingAcc = true
                            }}"
                          ></switch-user-modal>
                        </div>
                      `
                    : html`
                        <div class="aioha-view ${viewDirClass}">
                          <login-modal
                            loginTitle="${this._messages.t('user.addAccount')}"
                            .loginHelpUrl="${this.loginHelpUrl}"
                            .loginOptions="${this.loginOptions}"
                            .discOptions="${this.discOptions}"
                            .arrangement="${this.arrangement}"
                            .forceShowProviders="${this.forceShowProviders}"
                            .onLogin="${this._handleLogin}"
                            .onClose="${this._onClose}"
                            .onCancel="${() => {
                              this._viewDirection = 'back'
                              this._addingAcc = false
                            }}"
                          ></login-modal>
                        </div>
                      `
                  : html`
                      <div class="aioha-view ${viewDirClass}">
                        <user-modal
                          imageServer="${this.imageServer}"
                          explorerUrl="${this.explorerUrl}"
                          .onClose="${this._onClose}"
                          .onSwitchUser="${() => {
                            this._viewDirection = 'forward'
                            this._switchingUser = true
                          }}"
                        ></user-modal>
                      </div>
                    `
                : html`
                    <div class="aioha-view ${viewDirClass}">
                      <login-modal
                        .loginTitle="${this.loginTitle}"
                        .loginHelpUrl="${this.loginHelpUrl}"
                        .loginOptions="${this.loginOptions}"
                        .discOptions="${this.discOptions}"
                        .arrangement="${this.arrangement}"
                        .forceShowProviders="${this.forceShowProviders}"
                        .onLogin="${this._handleLogin}"
                        .onClose="${this._onClose}"
                      ></login-modal>
                    </div>
                  `}
            </div>
          </div>
        </div>
      </div>
    `
  }

  static styles = styles
}

declare global {
  interface HTMLElementTagNameMap {
    'aioha-modal': AiohaModal
    'aioha-provider': AiohaProvider
  }
}

interface InitAiohaModalOptions {
  displayed?: boolean
  lightMode?: boolean
  colorScheme?: ColorScheme
  loginTitle?: string
  loginHelpUrl?: string
  loginOptions: LoginOptions
  discOptions?: DiscoverOptions
  forceShowProviders?: Providers[]
  arrangement?: Arrangement
  imageServer?: string
  explorerUrl?: string
  language?: string
  direction?: 'ltr' | 'rtl' | 'auto'
  messages?: Messages
  onLogin?: (result: LoginResult) => any
  onClose?: () => any
}

export const initModal = (
  aioha: Aioha,
  element: HTMLElement,
  {
    displayed = false,
    lightMode = false,
    colorScheme,
    loginTitle,
    loginHelpUrl,
    loginOptions,
    discOptions,
    forceShowProviders = [],
    arrangement = 'list',
    imageServer = 'https://images.hive.blog',
    explorerUrl = 'https://hivehub.dev',
    language = 'en',
    direction = 'auto',
    messages,
    onLogin,
    onClose
  }: InitAiohaModalOptions
) => {
  const provider = document.createElement('aioha-provider')
  provider.aioha = aioha
  element.appendChild(provider)

  const modal = document.createElement('aioha-modal')
  modal.displayed = displayed
  modal.lightMode = lightMode
  modal.colorScheme = colorScheme
  if (loginTitle !== undefined) modal.loginTitle = loginTitle
  modal.loginHelpUrl = loginHelpUrl
  modal.loginOptions = loginOptions
  modal.discOptions = discOptions
  modal.forceShowProviders = forceShowProviders
  modal.arrangement = arrangement
  modal.imageServer = imageServer
  modal.explorerUrl = explorerUrl
  modal.language = language
  modal.direction = direction
  modal.messages = messages
  modal.onLogin = onLogin
  modal.onClose = onClose
  provider.appendChild(modal)
  return modal
}
