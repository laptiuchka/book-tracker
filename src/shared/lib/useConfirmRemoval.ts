import { useConfirm } from 'primevue/useconfirm'

export interface ConfirmRemovalOptions {
    header?: string
    message: string
    acceptLabel?: string
    onAccept: () => void
}

export function useConfirmRemoval() {
    const confirm = useConfirm()

    function confirmRemoval(options: ConfirmRemovalOptions) {
        confirm.require({
            header: options.header ?? 'Підтвердження видалення',
            message: options.message,
            icon: 'pi pi-exclamation-triangle',
            rejectLabel: 'Скасувати',
            acceptLabel: options.acceptLabel ?? 'Видалити',
            rejectProps: {
                severity: 'secondary',
                outlined: true,
            },
            acceptProps: {
                severity: 'danger',
            },
            accept: options.onAccept,
        })
    }

    return { confirmRemoval }
}