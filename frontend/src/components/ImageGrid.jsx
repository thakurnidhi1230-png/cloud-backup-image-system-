import { useState } from 'react';
import { Trash2, Download, Tag } from 'lucide-react';

const ImageGrid = ({ images, onDelete }) => {
  if (!images || images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        <p className="text-xl font-medium">No images found</p>
        <p className="mt-2 text-sm">Upload some photos to get started!</p>
      </div>
    );
  }

  return (
    <div className="masonry-grid">
      {images.map((image) => (
        <ImageCard key={image._id} image={image} onDelete={onDelete} />
      ))}
    </div>
  );
};

const ImageCard = ({ image, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this image?')) {
      setIsDeleting(true);
      await onDelete(image._id);
    }
  };

  const handleDownload = () => {
    // Basic download trigger
    fetch(image.imageUrl)
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(new Blob([blob]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `image-${image._id}.jpg`);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      })
      .catch((err) => console.error('Download failed', err));
  };

  return (
    <div className={`masonry-item relative group overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 transition-all cursor-pointer ${isDeleting ? 'opacity-50' : ''}`}>
      {/* Blur placeholder effect */}
      <img
        src={image.imageUrl}
        alt={image.tags?.join(', ')}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        className={`w-full h-auto object-cover transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
        <div className="flex justify-end gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleDownload(); }}
            className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/40 transition-colors"
            title="Download"
          >
            <Download size={18} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleDelete(); }}
            disabled={isDeleting}
            className="p-2 bg-red-500/80 backdrop-blur-sm rounded-full text-white hover:bg-red-600 transition-colors"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
        
        {image.tags && image.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <Tag size={14} className="text-gray-300" />
            {image.tags.map((tag, idx) => (
              <span key={idx} className="px-2 py-1 bg-black/40 backdrop-blur-md rounded-md text-xs text-white">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGrid;
