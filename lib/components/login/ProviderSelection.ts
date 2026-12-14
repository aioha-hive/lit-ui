import { LitElement, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { consume } from '@lit/context'
import { AiohaCtx } from '@aioha/providers/lit'
import type { Aioha } from '@aioha/aioha'
import { Providers } from '@aioha/aioha'
import { MessagesController } from '../../messages-controller.js'
import { ProviderInfo } from '../ProviderInfo.js'
import { CloseIcon, EyeIcon } from '../Icons.js'

type ProviderCb = (provider: Providers) => any
export type Arrangement = 'list' | 'grid'

const ProvidersSeq: Providers[] = [
  Providers.Keychain,
  Providers.PeakVault,
  Providers.MetaMaskSnap,
  Providers.HiveAuth,
  Providers.HiveSigner,
  Providers.Ledger,
  Providers.ViewOnly
]

@customElement('provider-selection')
export class ProviderSelection extends LitElement {
  @property({ type: String })
  helpUrl?: string

  @property({ attribute: false })
  forceShow: Providers[] = []

  @property({ attribute: false })
  arrangement: Arrangement = 'list'

  @property({ attribute: false })
  onCancel?: () => any

  @property({ attribute: false })
  onSelected?: ProviderCb

  @consume({ context: AiohaCtx })
  private _aioha!: Aioha

  private _messages = new MessagesController(this)

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this
  }

  private _getProviderName(provider: Providers): string {
    if (provider === Providers.ViewOnly) return this._messages.t('wallet.provider.viewOnly')
    if (provider === Providers.Custom) return this._messages.t('wallet.provider.other')
    return ProviderInfo[provider].name
  }

  private _getProviderBadge(provider: Providers): string | undefined {
    if (provider === Providers.Keychain) return this._messages.t('wallet.badge.popular')
    if (provider === Providers.MetaMaskSnap) return this._messages.t('wallet.badge.snap')
    return ProviderInfo[provider].loginBadge
  }

  private _renderBadge(label?: string) {
    if (!label) return html``
    return html`
      <span
        class="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium text-gray-600 bg-gray-200 rounded-md dark:bg-gray-800 dark:text-gray-200"
      >
        ${label}
      </span>
    `
  }

  private _renderProviderIcon(provider: Providers, size: 'sm' | 'lg') {
    const { icon, iconDark } = ProviderInfo[provider]
    if (provider === Providers.ViewOnly) return EyeIcon(size === 'sm' ? 5 : 8)
    const iconClass = size === 'sm' ? 'h-5 w-5' : 'h-8 w-8'
    return iconDark
      ? html`
          <svg aria-hidden="true" class="${iconClass} block dark:hidden">
            <image href="${icon}" class="${iconClass}" />
          </svg>
          <svg aria-hidden="true" class="${iconClass} hidden dark:block">
            <image href="${iconDark}" class="${iconClass}" />
          </svg>
        `
      : html`
          <svg aria-hidden="true" class="${iconClass}">
            <image href="${icon}" class="${iconClass}" />
          </svg>
        `
  }

  private _renderProviderBtnList(provider: Providers, forceShow: boolean) {
    if (!this._aioha.isProviderEnabled(provider) && !(forceShow && this._aioha.isProviderRegistered(provider))) {
      return html``
    }

    const name = this._getProviderName(provider)
    const badge = this._getProviderBadge(provider)
    return html`
      <li>
        <button
          type="button"
          class="flex items-center gap-3 w-full p-3 text-sm font-medium text-gray-900 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 hover:shadow-sm hover:cursor-pointer dark:border-gray-500/60 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white"
          @click="${() => this.onSelected?.(provider)}"
        >
          <span
            class="flex h-10 w-10 flex-none items-center justify-center rounded-lg border border-gray-200 bg-white dark:border-gray-500/60 dark:bg-gray-700"
          >
            ${this._renderProviderIcon(provider, 'sm')}
          </span>
          <span class="min-w-0 flex-1 text-start break-words">${name}</span>
          ${this._renderBadge(badge)}
        </button>
      </li>
    `
  }

  private _renderProviderBtnGrid(provider: Providers, forceShow: boolean) {
    if (!this._aioha.isProviderEnabled(provider) && !(forceShow && this._aioha.isProviderRegistered(provider))) {
      return html``
    }

    const name = this._getProviderName(provider)
    const badge = this._getProviderBadge(provider)
    return html`
      <button
        type="button"
        class="flex flex-col items-center justify-center gap-3 w-full min-h-32 p-4 text-sm font-medium text-gray-900 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 hover:shadow-sm hover:cursor-pointer dark:border-gray-500/60 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white"
        @click="${() => this.onSelected?.(provider)}"
      >
        <span
          class="flex h-14 w-14 flex-none items-center justify-center rounded-xl border border-gray-200 bg-white dark:border-gray-500/60 dark:bg-gray-700"
        >
          ${this._renderProviderIcon(provider, 'lg')}
        </span>
        <span class="text-center text-sm font-medium leading-snug break-words">${name}</span>
        ${this._renderBadge(badge)}
      </button>
    `
  }

  render() {
    return html`
      <p class="text-sm font-normal text-gray-500 dark:text-gray-300">${this._messages.t('wallet.connectInstruction')}</p>
      ${this.arrangement === 'list'
        ? html`
            <ul class="mt-4 mb-2 space-y-3">
              ${ProvidersSeq.map((p) => this._renderProviderBtnList(p, this.forceShow.includes(p)))}
            </ul>
          `
        : html`
            <div class="aioha-provider-grid grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 mb-2">
              ${ProvidersSeq.map((p) => this._renderProviderBtnGrid(p, this.forceShow.includes(p)))}
            </div>
          `}
      ${this.helpUrl
        ? html`
            <a
              href="${this.helpUrl}"
              target="_blank"
              class="inline-flex items-center mt-2 text-xs font-normal text-gray-500 hover:underline dark:text-gray-300"
            >
              <svg class="w-3 h-3 me-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                <path
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M7.529 7.988a2.502 2.502 0 0 1 5 .191A2.441 2.441 0 0 1 10 10.582V12m-.01 3.008H10M19 10a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
              ${this._messages.t('wallet.helpLink')}
            </a>
          `
        : ''}
      ${typeof this.onCancel === 'function'
        ? html`
            <button
              type="button"
              class="flex gap-2 items-center justify-center my-3 mx-auto text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
              @click="${this.onCancel}"
            >
              ${CloseIcon(this._messages.t('action.cancel'))} ${this._messages.t('action.cancel')}
            </button>
          `
        : ''}
    `
  }
}
