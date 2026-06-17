import { motion, AnimatePresence } from 'framer-motion';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
  isDestructive = false
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-on-background/40 z-[60]"
            onClick={onCancel}
          />
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-surface rounded-2xl w-full max-w-sm p-6 flex flex-col gap-4 pointer-events-auto shadow-lg"
            >
              <h3 className="text-headline-md font-semibold text-on-surface">{title}</h3>
              <p className="text-body-md text-secondary">{message}</p>
              <div className="flex gap-3 justify-end mt-2">
                <button
                  onClick={onCancel}
                  className="px-4 py-2 rounded-xl text-label-md font-medium text-secondary hover:bg-surface-container transition-colors"
                >
                  {cancelText}
                </button>
                <button
                  onClick={onConfirm}
                  className={`px-4 py-2 rounded-xl text-label-md font-medium transition-colors ${
                    isDestructive 
                      ? 'bg-error text-on-error hover:bg-error/90' 
                      : 'bg-primary-container text-on-primary hover:bg-primary-container/90'
                  }`}
                >
                  {confirmText}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
