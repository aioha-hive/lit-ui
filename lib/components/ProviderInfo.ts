import { Providers } from '@aioha/aioha'
import KeychainIcon from '../logos/keychain.svg'
import PeakVaultIcon from '../logos/peakvault.svg'
import HiveAuthIcon from '../logos/hiveauth-light.svg'
import HiveAuthIconDark from '../logos/hiveauth-dark.svg'
import HiveSignerIcon from '../logos/hivesigner.svg'
import LedgerIcon from '../logos/ledger-light.svg'
import LedgerIconDark from '../logos/ledger-dark.svg'
import MetaMaskIcon from '../logos/metamask.svg'
import GoogleDriveIcon from '../logos/google-drive.svg'

export interface ProviderMetadata {
  name: string
  icon: string
  iconDark?: string
  loginBadge?: string
  url?: string
  discovery?: boolean
}

export const ProviderInfo: { [provider in Providers]: ProviderMetadata } = {
  [Providers.Keychain]: {
    name: 'Keychain',
    icon: KeychainIcon,
    loginBadge: 'Popular',
    url: 'https://hive-keychain.com'
  },
  [Providers.PeakVault]: {
    name: 'Peak Vault',
    icon: PeakVaultIcon,
    url: 'https://vault.peakd.com'
  },
  [Providers.HiveAuth]: {
    name: 'HiveAuth',
    icon: HiveAuthIcon,
    iconDark: HiveAuthIconDark
  },
  [Providers.HiveSigner]: {
    name: 'HiveSigner',
    icon: HiveSignerIcon
  },
  [Providers.Ledger]: {
    name: 'Ledger',
    icon: LedgerIcon,
    iconDark: LedgerIconDark,
    discovery: true
  },
  [Providers.MetaMaskSnap]: {
    name: 'MetaMask',
    loginBadge: 'Hive Snap',
    icon: MetaMaskIcon,
    url: 'https://snaps.metamask.io/snap/npm/hiveio/metamask-snap',
    discovery: true
  },
  [Providers.ViewOnly]: {
    name: 'View Only',
    icon: ''
  },
  [Providers.Custom]: {
    name: 'Other Wallet',
    icon: ''
  }
}

const CustomProviderInfo: { [provider in string]: ProviderMetadata } = {
  googledrive: {
    name: 'Google Drive',
    icon: GoogleDriveIcon,
    discovery: true
  }
}

/** Returns metadata for a built-in or custom provider. */
export const getProviderInfo = (provider: Providers | string): ProviderMetadata => {
  const unk = { name: provider, icon: '' }
  if (typeof provider === 'string') {
    return CustomProviderInfo[provider] ?? unk
  }
  return ProviderInfo[provider] ?? unk
}
