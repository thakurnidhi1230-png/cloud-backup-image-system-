import { useState, useRef } from 'react';
import { X, UploadCloud, CheckCircle, Loader } from 'lucide-react';
import axios from 'axios';
import api from '../api/axios'; // Our configured axios

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [tags, setTags] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setError('');
    }
  };

  const resetState = () => {
    setFile(null);
    setPreview('');
    setTags('');
    setUploading(false);
    setError('');
    setProgress(0);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first.');
      return;
    }
    
    setUploading(true);
    setError('');
    setProgress(10);

    try {
      // 1. Get Upload Signature from Backend
      const signatureRes = await api.get('/upload/signature');
      const { timestamp, signature } = signatureRes.data;
      const apiKey = import.meta.env.VITE_CLOUDINARY_API_KEY;
      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

      setProgress(30);

      // 2. Upload to Cloudinary using the signature
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', timestamp);
      formData.append('signature', signature);
      formData.append('folder', 'cloud-photos'); // Match backend

      const uploadRes = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        formData,
        {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            // map 30 to 80 percent for cloudinary upload
            setProgress(30 + Math.floor(percentCompleted * 0.5));
          }
        }
      );

      const imageUrl = uploadRes.data.secure_url;
      const publicId = uploadRes.data.public_id;

      setProgress(90);

      // 3. Save metadata to Backend
      const tagsArray = tags.split(',').map((tag) => tag.trim()).filter((tag) => tag !== '');
      
      const metaRes = await api.post('/images', {
        imageUrl,
        publicId,
        tags: tagsArray
      });

      setProgress(100);
      onUploadSuccess(metaRes.data);
      
      setTimeout(() => {
        handleClose();
      }, 500);

    } catch (err) {
      console.error(err);
      setError('Upload failed. Please check your config and try again.');
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden transform transition-all">
        <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <UploadCloud size={24} className="text-blue-500" />
            Upload Photo
          </h3>
          <button 
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            disabled={uploading}
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm dark:bg-red-900/30 dark:text-red-400">
              {error}
            </div>
          )}

          {!preview ? (
            <div 
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud size={48} className="text-gray-400 mb-4" />
              <p className="text-sm font-medium text-gray-900 dark:text-gray-200">
                Click to browse or drag and drop
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                PNG, JPG, WEBP up to 10MB
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-900 h-48 flex items-center justify-center">
                <img src={preview} alt="Preview" className="max-h-full object-contain" />
                {!uploading && (
                  <button 
                    onClick={() => { setFile(null); setPreview(''); }}
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g. vacation, landscape, portrait"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  disabled={uploading}
                />
              </div>
            </div>
          )}

          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange} 
          />

          {uploading && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? <Loader className="animate-spin" size={18} /> : <CheckCircle size={18} />}
              {uploading ? 'Processing' : 'Upload'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
