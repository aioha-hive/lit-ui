import { LitElement, html } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import { consume } from '@lit/context'
import { AiohaCtx, UserCtx, ProviderCtx, OtherUsersCtx } from '@aioha/providers/lit'
import type { Aioha, Providers, PersistentLoginProvs } from '@aioha/aioha'
import { MessagesController } from '../messages-controller.js'
import { CloseIcon, PlusIcon, EditIcon } from './Icons.js'
import { RightAngledArrow, RmRowIcon } from './TableUtils.js'
import { ProviderInfo } from './ProviderInfo.js'

@customElement('switch-user-modal')
export class SwitchUserModal extends LitElement {
  @property({ attribute: false })
  onClose!: () => any

  @property({ attribute: false })
  onSelect!: (user: string) => any

  @property({ attribute: false })
  onAddAcc!: () => any

  @consume({ context: AiohaCtx })
  private _aioha!: Aioha

  @consume({ context: UserCtx, subscribe: true })
  private _user?: string

  @consume({ context: ProviderCtx, subscribe: true })
  private _provider?: Providers

  @consume({ context: OtherUsersCtx, subscribe: true })
  private _otherUsers!: PersistentLoginProvs

  private _messages = new MessagesController(this)

  @state()
  private _editing = false

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this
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

  private async _handleUserClick(selected: string) {
    if (this._editing) {
      if (selected === this._user) {
        await this._aioha.logout()
      } else {
        this._aioha.removeOtherLogin(selected)
      }
    } else {
      this.onSelect(selected)
    }
  }

  render() {
    return html`
      <div class="sticky top-0 z-10 flex items-center justify-between p-4 md:p-5 border-b rounded-t bg-white dark:bg-gray-700 dark:border-gray-600">
        <h3 id="aioha-modal-title" class="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">${this._messages.t('user.switch')}</h3>
        <button
          type="button"
          class="text-gray-500 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm h-10 w-10 ms-auto inline-flex justify-center items-center dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white cursor-pointer"
          @click="${this.onClose}"
          aria-label="${this._messages.t('modal.close')}"
        >
          ${CloseIcon(this._messages.t('modal.close'))}
        </button>
      </div>
      <div class="w-full overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
          <tbody class="bg-white divide-y divide-gray-200 dark:bg-gray-700 dark:divide-gray-600">
            ${this._user
              ? html`
                  <tr
                    class="hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer"
                    role="button"
                    tabindex="0"
                    aria-label="${this._editing ? this._messages.t('user.removeConfirm', { user: this._user }) : this._messages.t('user.switchTo', { user: this._user })}"
                    @click="${() => this._handleUserClick(this._user!)}"
                    @keydown="${(e: KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        this._handleUserClick(this._user!)
                      }
                    }}"
                  >
                    <td class="px-5 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900 dark:text-gray-100">${this._user}</div>
                    </td>
                    <td class="px-3 py-4 whitespace-nowrap">
                      ${this._renderBadge(this._provider ? ProviderInfo[this._provider].name : undefined)}
                    </td>
                    ${this._editing ? RmRowIcon(12, this._messages.t('user.removeAccount')) : RightAngledArrow(12)}
                  </tr>
                `
              : ''}
            ${Object.keys(this._otherUsers).map(
              (u) => html`
                <tr
                  class="hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer"
                  role="button"
                  tabindex="0"
                  aria-label="${this._editing ? this._messages.t('user.removeConfirm', { user: u }) : this._messages.t('user.switchTo', { user: u })}"
                  @click="${() => this._handleUserClick(u)}"
                  @keydown="${(e: KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      this._handleUserClick(u)
                    }
                  }}"
                >
                  <td class="px-5 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900 dark:text-gray-100">${u}</div>
                  </td>
                  <td class="px-3 py-4 whitespace-nowrap">
                    ${this._renderBadge(this._otherUsers[u] ? ProviderInfo[this._otherUsers[u]].name : undefined)}
                  </td>
                  ${this._editing ? RmRowIcon(12, this._messages.t('user.removeAccount')) : RightAngledArrow(12)}
                </tr>
              `
            )}
          </tbody>
        </table>
        ${this._editing
          ? html`
              <div class="flex gap-2 my-5 mx-auto justify-center">
                <button
                  type="button"
                  class="flex gap-1 items-center justify-center text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
                  @click="${() => {
                    this._editing = false
                  }}"
                >
                  ${this._messages.t('action.done')}
                </button>
              </div>
            `
          : html`
              <div class="flex gap-2 my-5 mx-auto justify-center">
                <button
                  type="button"
                  class="flex gap-1 items-center justify-center text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm ps-3.5 pe-4 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
                  @click="${() => {
                    this._editing = true
                  }}"
                >
                  ${EditIcon()} ${this._messages.t('action.edit')}
                </button>
                <button
                  type="button"
                  class="flex gap-1 items-center justify-center text-gray-900 bg-white border border-gray-300 focus:outline-none hover:bg-gray-100 font-medium rounded-lg text-sm ps-3 pe-4 py-2.5 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-800 enabled:hover:cursor-pointer disabled:hover:cursor-not-allowed"
                  @click="${this.onAddAcc}"
                >
                  ${PlusIcon()} ${this._messages.t('user.addAccountBtn')}
                </button>
              </div>
            `}
      </div>
    `
  }
}
