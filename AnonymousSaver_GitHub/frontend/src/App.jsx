import { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, FileDown, Sun, Moon, Settings, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const API_BASE = 'http://127.0.0.1:8000/api';

function App() {
  const [themes, setThemes] = useState([]);
  const [selectedTheme, setSelectedTheme] = useState('amoled_black');
  const [file, setFile] = useState(null);
  
  const [originalPdfUrl, setOriginalPdfUrl] = useState(null);
  const [previewPdfUrl, setPreviewPdfUrl] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/themes`)
      .then(res => setThemes(res.data))
      .catch(err => console.error("Failed to load themes", err));
  }, []);

  useEffect(() => {
    if (file && selectedTheme) {
      generatePreview(file, selectedTheme);
    }
  }, [file, selectedTheme]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setOriginalPdfUrl(URL.createObjectURL(selectedFile));
      setError(null);
    } else {
      setError("Please select a valid PDF file.");
    }
  };

  const generatePreview = async (currentFile, themeId) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', currentFile);
      formData.append('theme_id', themeId);
      formData.append('preview', 'true');

      const response = await axios.post(`${API_BASE}/process`, formData, {
        responseType: 'blob'
      });
      
      const newUrl = URL.createObjectURL(response.data);
      setPreviewPdfUrl(newUrl);
    } catch (err) {
      console.error(err);
      setError("Failed to generate preview. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!file) return;
    setDownloading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('theme_id', selectedTheme);
      formData.append('preview', 'false');

      const response = await axios.post(`${API_BASE}/process`, formData, {
        responseType: 'blob'
      });
      
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dark_${file.name}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError("Failed to process full PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-gray-200">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-surface-hover bg-surface/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Moon className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">Anonymous Saver</h1>
        </div>
        
        {file && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-surface rounded-xl border border-surface-hover">
              <span className="text-sm text-gray-400">Theme:</span>
              <select 
                value={selectedTheme} 
                onChange={e => setSelectedTheme(e.target.value)}
                className="bg-transparent text-sm font-medium text-white focus:outline-none cursor-pointer"
              >
                {themes.map(t => (
                  <option key={t.id} value={t.id} className="bg-surface">{t.name}</option>
                ))}
              </select>
            </div>
            <button 
              onClick={handleDownload}
              disabled={downloading}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-lg shadow-primary/20",
                downloading ? "bg-primary/50 cursor-not-allowed" : "bg-primary hover:bg-blue-400 text-white hover:shadow-primary/40"
              )}
            >
              {downloading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
              {downloading ? "Processing Full PDF..." : "Export PDF"}
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex">
        {!file ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <label className="group relative flex flex-col items-center justify-center w-full max-w-2xl h-80 rounded-3xl border-2 border-dashed border-surface-hover bg-surface/30 hover:bg-surface/60 transition-all duration-300 cursor-pointer overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="z-10 flex flex-col items-center">
                <div className="p-4 bg-surface rounded-2xl shadow-xl shadow-black/50 mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold text-white mb-2">Drop your eye-straining PDF here</h2>
                <p className="text-gray-400 text-sm max-w-sm text-center">
                  We'll convert harsh white backgrounds into a calm, low-eye-fatigue dark mode instantly.
                </p>
              </div>
              <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
            </label>
            {error && <p className="mt-6 text-red-400 text-sm bg-red-400/10 px-4 py-2 rounded-lg">{error}</p>}
          </div>
        ) : (
          <div className="flex-1 flex w-full">
            {/* Split Screen Container */}
            <div className="flex-1 flex flex-col border-r border-surface-hover relative bg-black/20">
              <div className="absolute top-4 left-4 z-10 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg text-xs font-semibold tracking-wider text-gray-400 border border-white/5 uppercase">Original</div>
              {originalPdfUrl && (
                <iframe src={`${originalPdfUrl}#toolbar=0`} className="w-full h-full border-none" title="Original PDF" />
              )}
            </div>
            
            <div className="flex-1 flex flex-col relative bg-background">
              <div className="absolute top-4 right-4 z-10 px-3 py-1.5 bg-primary/20 backdrop-blur-md rounded-lg text-xs font-semibold tracking-wider text-primary border border-primary/20 uppercase shadow-lg">Reading Mode</div>
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface/80 backdrop-blur-sm z-20">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin mb-4" />
                  <p className="text-sm font-medium animate-pulse text-primary/80">Processing Page 1 Preview...</p>
                </div>
              ) : previewPdfUrl ? (
                <iframe src={`${previewPdfUrl}#toolbar=0`} className="w-full h-full border-none" title="Preview PDF" />
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <p className="text-gray-500">Preview not available</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
