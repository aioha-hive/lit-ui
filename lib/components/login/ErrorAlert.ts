import { html } from 'lit'

const URL_PATTERN = /(https?:\/\/[^\s]+)/g

export const ErrorAlert = (error: string) => {
  return html`
    <div
      class="flex items-center px-3 py-2 mb-2 text-sm text-red-800 border border-red-300 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 dark:border-red-800"
      role="alert"
    >
      <span class="break-words">
        ${error.split(URL_PATTERN).map((part) =>
          part.match(/^https?:\/\//)
            ? html`
                <a
                  href="${part}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="underline break-all hover:no-underline"
                  >${part}</a
                >
              `
            : part
        )}
      </span>
    </div>
  `
}
