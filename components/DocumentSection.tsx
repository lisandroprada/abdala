import React, { useState, useRef } from 'react';
import { PdfDocument } from '../types';
import { uploadFile } from '../services/storageService';

interface DocumentSectionProps {
    documents: PdfDocument[];
    onAddDocument: (doc: PdfDocument) => void;
    onDeleteDocument: (id: string) => void;
}

const DocumentSection: React.FC<DocumentSectionProps> = ({ documents, onAddDocument, onDeleteDocument }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    // Form State
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.type !== 'application/pdf') {
                alert('Solo se permiten archivos PDF.');
                return;
            }
            setSelectedFile(file);
            setName(file.name.replace('.pdf', ''));
            setIsUploading(true);
        }
    };

    const handleSave = async () => {
        if (!selectedFile || !name) {
            alert('Por favor, seleccione un archivo y asígnele un nombre.');
            return;
        }

        setIsSaving(true);
        try {
            const path = `documents/${Date.now()}_${selectedFile.name}`;
            const downloadUrl = await uploadFile(selectedFile, path);

            onAddDocument({
                id: Date.now().toString(),
                url: downloadUrl,
                name,
                description,
                date: new Date().toLocaleDateString()
            });

            // Reset
            setIsUploading(false);
            setSelectedFile(null);
            setName('');
            setDescription('');
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (error) {
            console.error("Error uploading document:", error);
            alert("Error al subir el documento.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="mb-12">
            <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
                <h3 className="text-2xl font-bold text-gray-900">Documentación Técnica (PDF)</h3>
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 bg-propietas-dark text-white px-4 py-2 rounded-lg hover:bg-blue-900 transition shadow-sm"
                >
                    <i className="ph ph-file-pdf text-lg"></i>
                    Subir Plano/Doc
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="application/pdf" 
                    onChange={handleFileChange}
                />
            </div>

            {/* Upload Form */}
            {isUploading && (
                <div className="bg-white p-6 rounded-xl shadow-lg border border-blue-200 mb-8 animate-fade-in-down">
                    <h4 className="font-bold text-gray-800 mb-4">Subir Nuevo Documento</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Nombre del Archivo</label>
                            <input 
                                type="text" 
                                value={name} 
                                onChange={e => setName(e.target.value)} 
                                className="w-full border-gray-300 rounded-md text-sm p-2 focus:border-propietas-light" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Descripción (Opcional)</label>
                            <input 
                                type="text" 
                                value={description} 
                                onChange={e => setDescription(e.target.value)} 
                                className="w-full border-gray-300 rounded-md text-sm p-2 focus:border-propietas-light" 
                                placeholder="Ej: Planta Baja Aprobada"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button onClick={() => setIsUploading(false)} disabled={isSaving} className="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm">Cancelar</button>
                        <button 
                            onClick={handleSave} 
                            disabled={isSaving}
                            className="bg-propietas-light text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-cyan-600 transition flex items-center gap-2"
                        >
                            {isSaving ? <><i className="ph ph-spinner animate-spin"></i> Subiendo...</> : 'Guardar PDF'}
                        </button>
                    </div>
                </div>
            )}

            {/* Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documents.map(doc => (
                    <div key={doc.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between group hover:border-propietas-light transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center text-red-500">
                                <i className="ph ph-file-pdf text-2xl"></i>
                            </div>
                            <div>
                                <h5 className="font-bold text-gray-900">{doc.name}</h5>
                                <p className="text-xs text-gray-500">{doc.description || 'Sin descripción'} • {doc.date}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <a 
                                href={doc.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-2 text-gray-400 hover:text-propietas-light hover:bg-blue-50 rounded-full transition-colors"
                                title="Ver Documento"
                            >
                                <i className="ph ph-eye text-xl"></i>
                            </a>
                            {/* 
                            <button 
                                onClick={() => onDeleteDocument(doc.id)}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                title="Eliminar"
                            >
                                <i className="ph ph-trash text-xl"></i>
                            </button>
                            */}
                        </div>
                    </div>
                ))}
                
                {documents.length === 0 && !isUploading && (
                    <div className="col-span-full text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300 text-gray-500">
                        <p>No hay documentos cargados aún.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default DocumentSection;