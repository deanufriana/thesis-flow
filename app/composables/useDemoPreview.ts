import { apiHref } from '~/utils/format'

export interface PreviewPayload {
  kind: 'guidance-card' | 'submission-form' | 'document'
  title: string
  subtitle?: string
  meta?: Array<{ label: string; value: string }>
  body?: string
  advisors?: Array<{ position: number; name: string; proposalStatus: string; thesisStatus: string }>
  logs?: Array<{ meetingDate: string; lecturerName: string; note: string }>
  qrToken?: string
}

export function useDemoPreview() {
  const config = useRuntimeConfig()
  const isOpen = useState<boolean>('tf-preview-open', () => false)
  const payload = useState<PreviewPayload | null>('tf-preview-payload', () => null)

  function openPreview(data: PreviewPayload) {
    payload.value = data
    isOpen.value = true
  }

  function closePreview() {
    isOpen.value = false
  }

  function openOrNavigatePdf(apiPath: string, fallbackPreview: PreviewPayload) {
    if (config.public.demoMode) {
      openPreview(fallbackPreview)
      return
    }
    if (import.meta.client) {
      window.open(apiHref(apiPath), '_blank', 'noopener,noreferrer')
    }
  }

  return {
    isOpen,
    payload,
    isDemo: computed(() => Boolean(config.public.demoMode)),
    openPreview,
    closePreview,
    openOrNavigatePdf,
  }
}
