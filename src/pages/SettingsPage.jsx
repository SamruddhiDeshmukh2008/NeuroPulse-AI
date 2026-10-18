import { useState } from 'react';
import { Settings, Download, Trash2, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { getApiErrorMessage } from '../utils/formatters';

export default function SettingsPage() {
  const [consent, setConsent] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleToggleConsent = () => {
    setConsent(!consent);
    toast.success(
      consent
        ? 'Text entries will no longer be saved.'
        : 'Text entries will now be saved for analysis history.'
    );
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const res = await api.exportData();
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'neuropulse-data-export.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Data exported successfully!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setExportLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.deleteData();
      toast.success('All your data has been deleted.');
      setDeleteModal(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center">
              <Settings size={20} className="text-white" />
            </div>
            <h1 className="section-title mb-0">Settings & Privacy</h1>
          </div>
          <p className="section-subtitle ml-[52px]">
            Manage your preferences and data
          </p>
        </div>

        <div className="space-y-6">
          {/* Consent Toggle */}
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-[var(--color-text)] mb-1">Save Text Entries</h3>
                <p className="text-sm text-[var(--color-text-secondary)]">
                  When enabled, your journal entries are saved to build analysis history. When
                  disabled, text is analysed in real-time only and not stored.
                </p>
              </div>
              <button
                onClick={handleToggleConsent}
                className="flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-brand-500/50 rounded-full transition-colors"
                role="switch"
                aria-checked={consent}
                aria-label="Toggle save text entries"
              >
                {consent ? (
                  <ToggleRight size={40} className="text-brand-500" />
                ) : (
                  <ToggleLeft size={40} className="text-gray-400" />
                )}
              </button>
            </div>
          </Card>

          {/* Export Data */}
          <Card>
            <h3 className="font-bold text-[var(--color-text)] mb-1">Export Your Data</h3>
            <p className="text-sm text-[var(--color-text-secondary)] mb-4">
              Download all your data (logs, alerts, and profile) as a JSON file.
            </p>
            <Button
              variant="secondary"
              onClick={handleExport}
              disabled={exportLoading}
              className="flex items-center gap-2"
            >
              {exportLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download size={16} />
                  Export Data
                </>
              )}
            </Button>
          </Card>

          {/* Delete Data */}
          <Card className="border border-red-200 dark:border-red-800">
            <h3 className="font-bold text-red-600 dark:text-red-400 mb-1">Danger Zone</h3>
            <p className="text-sm text-[var(--color-text-secondary)] mb-4">
              Permanently delete all your data. This action cannot be undone. We recommend
              exporting your data first.
            </p>
            <Button
              variant="danger"
              onClick={() => setDeleteModal(true)}
              className="flex items-center gap-2"
            >
              <Trash2 size={16} />
              Delete All My Data
            </Button>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete All Data"
      >
        <div className="space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center mx-auto">
            <Trash2 size={24} className="text-red-500" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-[var(--color-text)] mb-2">Are you sure?</p>
            <p className="text-sm text-[var(--color-text-secondary)]">
              This will permanently delete all your logs, analysis history, and alerts. This
              action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1 flex items-center justify-center gap-2"
              onClick={handleDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Deleting…
                </>
              ) : (
                'Yes, Delete Everything'
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
