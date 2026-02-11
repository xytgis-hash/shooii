import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, Star, Image as ImageIcon, Loader2, Plus, Move } from 'lucide-react';
import { useDrag, useDrop } from 'react-dnd';
import { motion, AnimatePresence } from 'motion/react';
import imageCompression from 'browser-image-compression';

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number; // Kept for interface compatibility but will default to Infinity
  onUpload?: (file: File) => Promise<string>;
}

const ItemTypes = {
  IMAGE: 'image',
};

interface SortableImageProps {
  id: any;
  index: number;
  src: string;
  moveImage: (dragIndex: number, hoverIndex: number) => void;
  removeImage: (index: number) => void;
  setAsMain: (index: number) => void;
  isMain: boolean;
}

const SortableImage: React.FC<SortableImageProps> = ({ id, index, src, moveImage, removeImage, setAsMain, isMain }) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop({
    accept: ItemTypes.IMAGE,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: any, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = (clientOffset as any).y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      moveImage(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.IMAGE,
    item: () => {
      return { id, index };
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0.4 : 1;
  drag(drop(ref));

  return (
    <motion.div
      layout
      ref={ref}
      style={{ opacity }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      data-handler-id={handlerId}
      className={`group relative aspect-square rounded-2xl overflow-hidden border transition-all duration-300 ${isMain ? 'ring-2 ring-black border-transparent shadow-lg' : 'border-gray-100 bg-gray-50 hover:shadow-md'}`}
    >
      <img src={src} alt={`预览 ${index}`} className="w-full h-full object-cover pointer-events-none select-none" />
      
      {/* Overlay Actions */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex flex-col justify-between p-3 opacity-0 group-hover:opacity-100">
          <div className="flex justify-between items-start">
            {/* Set Main Button */}
            {!isMain && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setAsMain(index); }}
                title="设为主图"
                className="p-2 bg-white/90 text-gray-400 rounded-full hover:bg-white hover:text-yellow-500 transition-colors cursor-pointer shadow-sm backdrop-blur-sm"
              >
                  <Star size={14} fill="currentColor" className={isMain ? "text-yellow-500" : ""} />
              </button>
            )}
            {isMain && <span />}

            {/* Delete Button */}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); removeImage(index); }}
              title="删除图片"
              className="p-2 bg-white/90 text-gray-400 rounded-full hover:bg-red-500 hover:text-white transition-colors cursor-pointer shadow-sm backdrop-blur-sm"
            >
              <X size={14} />
            </button>
          </div>
          
          <div className="flex items-center justify-center text-white/90">
             <Move size={20} className="drop-shadow-md" />
          </div>
      </div>

      {isMain && (
        <div className="absolute top-3 left-3 bg-black text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg z-10 pointer-events-none tracking-wide uppercase">
          Cover
        </div>
      )}
    </motion.div>
  );
};

export const ImageUploader: React.FC<ImageUploaderProps> = ({ images = [], onChange, maxImages = Infinity, onUpload }) => {
  const [activeTab, setActiveTab] = useState<'url' | 'upload'>('upload');
  const [urlInput, setUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleAddUrl = () => {
    if (!urlInput.trim()) return;
    // Removed strict limit check for URLs to allow flexibility, or keep it if strictly desired
    // But user asked for unlimited.
    onChange([...images, urlInput.trim()]);
    setUrlInput('');
  };

  const compressImage = async (file: File) => {
    const options = {
      maxSizeMB: 1,          // 限制在 1MB 以内
      maxWidthOrHeight: 1920, // 限制最大宽/高
      useWebWorker: true,
      initialQuality: 0.8
    };

    try {
      const compressedFile = await imageCompression(file, options);
      return compressedFile;
    } catch (error) {
      console.error("Compression failed:", error);
      return file; // If compression fails, return original
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    const newImages: string[] = [];
    const totalFiles = files.length;

    try {
      // Process files in parallel
      const promises = Array.from(files).map(async (file, index) => {
        // 1. Compress
        const compressedFile = await compressImage(file);
        
        // 2. Upload or Convert
        if (onUpload) {
          return await onUpload(compressedFile);
        } else {
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(compressedFile);
          });
        }
      });

      // Update progress roughly
      // Since Promise.all waits for all, we can't easily track granular progress 
      // without a wrapper, but for UI simplicity:
      const results = await Promise.all(promises);
      onChange([...images, ...results]);

    } catch (error) {
      console.error("Upload error", error);
      alert("部分图片上传失败");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      e.target.value = ''; // Reset input
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onChange(newImages);
  };

  const moveImage = useCallback((dragIndex: number, hoverIndex: number) => {
    const newImages = [...images];
    const [draggedImage] = newImages.splice(dragIndex, 1);
    newImages.splice(hoverIndex, 0, draggedImage);
    onChange(newImages);
  }, [images, onChange]);

  const setAsMain = (index: number) => {
    if (index === 0) return;
    const newImages = [...images];
    const [selectedImage] = newImages.splice(index, 1);
    newImages.unshift(selectedImage);
    onChange(newImages);
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'upload' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'
            }`}
          >
            本地上传
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'url' ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-black'
            }`}
          >
            网络链接
          </button>
        </div>
        
        <span className="text-xs font-medium text-gray-400">
           {images.length > 0 ? `已选择 ${images.length} 张图片` : '支持批量上传 / 自动压缩优化'}
        </span>
      </div>

      {/* Input Area */}
      <div className="bg-white rounded-2xl border border-dashed border-gray-300 overflow-hidden transition-colors hover:border-gray-400 hover:bg-gray-50 group">
        {activeTab === 'url' ? (
          <div className="p-8 flex gap-3">
            <input
              type="url"
              value={urlInput || ''}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all font-medium"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddUrl())}
            />
            <button
              type="button"
              onClick={handleAddUrl}
              className="bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-lg hover:shadow-xl active:scale-95 transform"
            >
              添加
            </button>
          </div>
        ) : (
          <div className="relative p-12 flex flex-col items-center justify-center cursor-pointer text-center">
             <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
            />
            {isUploading ? (
              <div className="flex flex-col items-center animate-in fade-in">
                 <Loader2 className="animate-spin text-black mb-4" size={32} />
                 <p className="text-sm font-bold text-gray-900">正在压缩处理...</p>
                 <p className="text-xs text-gray-400 mt-1">请稍候，我们正在优化图片体积</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-black group-hover:text-white transition-all duration-300">
                  <Plus size={28} />
                </div>
                <h4 className="text-lg font-bold text-gray-900 mb-2">点击或拖拽上传图片</h4>
                <p className="text-sm text-gray-400 max-w-xs mx-auto">
                  支持 JPG, PNG, WEBP • 系统将自动压缩大图以提升加载速度
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Gallery Grid */}
      <AnimatePresence>
        {images.length > 0 && (
          <motion.div 
            layout
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
          >
            {images.map((img, idx) => (
              <SortableImage
                key={`${img}-${idx}`} // Use combo key to avoid dupes if any
                id={img}
                index={idx}
                src={img}
                moveImage={moveImage}
                removeImage={removeImage}
                setAsMain={setAsMain}
                isMain={idx === 0}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
