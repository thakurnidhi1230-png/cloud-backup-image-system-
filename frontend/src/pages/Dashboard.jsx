import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ImageGrid from '../components/ImageGrid';
import UploadModal from '../components/UploadModal';
import api from '../api/axios';

const Dashboard = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const endpoint = searchQuery ? `/images?search=${searchQuery}` : '/images';
      const response = await api.get(endpoint);
      setImages(response.data);
    } catch (error) {
      console.error('Failed to fetch images', error);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch images when search query changes (debounced by a simple timer or just on enter/change)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchImages();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/images/${id}`);
      setImages(images.filter((img) => img._id !== id));
    } catch (error) {
      console.error('Failed to delete image', error);
      alert('Could not delete image');
    }
  };

  const handleUploadSuccess = (newImage) => {
    setImages([newImage, ...images]);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar 
        onSearch={setSearchQuery} 
        searchValue={searchQuery}
        onUploadClick={() => setIsUploadModalOpen(true)} 
      />
      
      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-16 text-gray-900 dark:text-gray-100">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <ImageGrid images={images} onDelete={handleDelete} />
        )}
      </main>

      <UploadModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
};

export default Dashboard;
