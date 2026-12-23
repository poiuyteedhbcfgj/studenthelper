import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { api } from '../api';
import ClassHub from './ClassHub';

export default function JkboseHub({ isAuthenticated, onLogin }) {
  const [activeClass, setActiveClass] = useState('10');
  const [activeStream, setActiveStream] = useState('General');
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const stream = ['11', '12'].includes(activeClass) ? activeStream : 'General';

    setLoading(true);
    setLoadError('');
    api
      .getCurriculum(activeClass, stream)
      .then((response) => {
        if (!cancelled) setSubjects(response.subjects || []);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message || 'Unable to load the study outline.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeClass, activeStream]);

  const handleClassChange = (nextClass) => {
    setActiveClass(nextClass);
    setActiveStream(['11', '12'].includes(nextClass) ? 'Science (PCM)' : 'General');
  };

  return (
    <div className="space-y-4">
      {loadError && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Could not load JKBOSE study materials: {loadError}</span>
        </div>
      )}
      <ClassHub
        board="JKBOSE"
        activeClass={activeClass}
        activeStream={activeStream}
        onClassChange={handleClassChange}
        onStreamChange={setActiveStream}
        subjects={subjects}
        loading={loading}
        isAuthenticated={isAuthenticated}
        onLogin={onLogin}
        progressTrackingEnabled={false}
      />
    </div>
  );
}
