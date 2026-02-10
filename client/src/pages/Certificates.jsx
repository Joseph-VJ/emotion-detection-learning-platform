import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { customerAPI } from '../api';

const saveBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export default function Certificates({ user, onNavigate }) {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    const loadCertificates = async () => {
      try {
        const response = await customerAPI.getCertificates();
        setCertificates(response.data?.data || []);
      } catch (error) {
        console.error('Failed to load certificates:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCertificates();
  }, []);

  const handleDownload = async (certificate) => {
    try {
      setDownloadingId(certificate.id);
      const response = await customerAPI.downloadCertificate(certificate.id);
      saveBlob(response.data, `eduquest-certificate-${certificate.certificateCode}.pdf`);
    } catch (error) {
      console.error('Failed to download certificate:', error);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="certificates" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Certificates</h1>
          <p className="text-text-muted mb-6">Download mission completion certificates as proof of progress.</p>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : certificates.length === 0 ? (
            <p className="text-text-muted">No certificates yet. Complete more missions to unlock them.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {certificates.map((certificate) => (
                <div key={certificate.id} className="bg-surface/40 border border-border/60 rounded-xl p-5">
                  <p className="text-text-primary text-lg font-semibold mb-1">{certificate.mission?.title || 'Mission Certificate'}</p>
                  <p className="text-text-muted text-sm mb-1">Subject: {certificate.mission?.subject || 'N/A'}</p>
                  <p className="text-text-muted text-sm mb-4">Code: {certificate.certificateCode}</p>
                  <button
                    onClick={() => handleDownload(certificate)}
                    disabled={downloadingId === certificate.id}
                    className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold disabled:opacity-50"
                  >
                    {downloadingId === certificate.id ? 'Downloading...' : 'Download PDF'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </GameLayer>
  );
}
