import React, { useState, useRef } from 'react';
import { Photo } from '../types';
import { uploadFile } from '../services/storageService';

interface PhotoGalleryProps {
    photos: Photo[];
    onAddPhoto: (photo: Photo) => void;
}

const PhotoGallery: React.FC<PhotoGalleryProps> = ({ photos, onAddPhoto }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false); // Controls if the form is visible
    const [isSaving, setIsSaving] = useState(false); // Controls the network request
    
    // Form State
    const [title, setTitle] = useState('');
    const [room, setRoom] = useState('');
    const [comment, setComment] = useState('');
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            setIsUploading(true);
        }
    };

    const handleSave = async () => {
        if (!previewUrl || !selectedFile) {
             alert("Error: No hay imagen seleccionada.");
             return;
        }
        if (!title) {
            alert("Por favor, ingrese un título para la imagen.");
            return;
        }
        if (!room) {
            alert("Por favor, indique el ambiente.");
            return;
        }

        setIsSaving(true);
        try {
            console.log("Starting upload for:", selectedFile.name);
            const path = `photos/${Date.now()}_${selectedFile.name}`;
            const downloadUrl = await uploadFile(selectedFile, path);
            console.log("Upload successful, URL:", downloadUrl);

            onAddPhoto({
                id: Date.now().toString(),
                url: downloadUrl,
                title,
                room,
                comment,
                date: new Date().toLocaleDateString()
            });
            // Reset
            setIsUploading(false);
            setPreviewUrl(null);
            setSelectedFile(null);
            setTitle('');
            setRoom('');
            setComment('');
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (error) {
            console.error("Error saving photo:", error);
            alert("Error al subir la foto. Por favor verifique su conexión y configuración.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="mb-12" id="gallery">
            <div className="section-header border-l-4 border-propietas-dark pl-4 mb-6 flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">Registro Fotográfico</h3>
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 bg-propietas-dark text-white px-4 py-2 rounded-lg hover:bg-blue-900 transition shadow-sm"
                >
                    <i className="ph ph-camera-plus text-lg"></i>
                    Subir Foto
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange}
                />
            </div>

            {/* Upload Modal / Inline Form */}
            {isUploading && previewUrl && (
                <div className="bg-white p-6 rounded-xl shadow-lg border border-blue-200 mb-8 flex flex-col md:flex-row gap-6 animate-fade-in-down">
                    <div className="w-full md:w-1/3 h-48 bg-gray-100 rounded-lg overflow-hidden">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 space-y-4">
                        <h4 className="font-bold text-gray-800">Detalles de la Imagen</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Título</label>
                                <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full border-gray-300 rounded-md text-sm p-2 focus:border-propietas-light focus:ring-1 focus:ring-propietas-light" placeholder="Ej: Humedad cielorraso" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Ambiente</label>
                                <input type="text" value={room} onChange={e => setRoom(e.target.value)} className="w-full border-gray-300 rounded-md text-sm p-2 focus:border-propietas-light focus:ring-1 focus:ring-propietas-light" placeholder="Ej: Estar / Comedor" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Comentarios</label>
                            <textarea value={comment} onChange={e => setComment(e.target.value)} rows={2} className="w-full border-gray-300 rounded-md text-sm p-2 focus:border-propietas-light focus:ring-1 focus:ring-propietas-light" placeholder="Describir estado..." />
                        </div>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setIsUploading(false)} disabled={isSaving} className="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm">Cancelar</button>
                            <button 
                                onClick={handleSave} 
                                disabled={isSaving}
                                className="bg-propietas-light text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-cyan-600 transition disabled:opacity-50 flex items-center gap-2"
                            >
                                {isSaving ? <><i className="ph ph-spinner animate-spin"></i> Guardando...</> : 'Guardar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {photos.map(photo => (
                    <div key={photo.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group hover:-translate-y-1 transition-transform duration-300 hover:shadow-md">
                        <div className="aspect-[4/3] overflow-hidden bg-gray-100 relative">
                            <img src={photo.url} alt={photo.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-white text-xs font-medium">{photo.date}</span>
                            </div>
                        </div>
                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-gray-900">{photo.title}</h4>
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{photo.room}</span>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-3">{photo.comment}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default PhotoGallery;