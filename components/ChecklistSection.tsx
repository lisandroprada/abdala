import React, { useState } from 'react';
import { ChecklistItem, Condition, Category } from '../types';

interface ChecklistSectionProps {
    items: ChecklistItem[];
    onUpdateItem: (id: string, updated: Partial<ChecklistItem>) => void;
    onAddItem: (item: ChecklistItem) => void;
}

const ChecklistSection: React.FC<ChecklistSectionProps> = ({ items, onUpdateItem, onAddItem }) => {
    const [filter, setFilter] = useState<string>('ALL');
    const [isFormOpen, setIsFormOpen] = useState(false);
    
    // New Item State
    const [newItemCategory, setNewItemCategory] = useState<Category>(Category.STRUCTURE);
    const [newItemName, setNewItemName] = useState('');
    
    const categories = Object.values(Category);

    const handleAddItem = () => {
        if (!newItemName) return;
        const newItem: ChecklistItem = {
            id: Date.now().toString(),
            category: newItemCategory,
            item: newItemName,
            technicalDetail: '',
            statusCurrent: Condition.PENDING,
            statusExpected: Condition.GOOD,
            notes: ''
        };
        onAddItem(newItem);
        setNewItemName('');
        setIsFormOpen(false);
    };

    const filteredItems = filter === 'ALL' ? items : items.filter(i => i.category === filter);

    const getStatusColor = (status: Condition) => {
        switch (status) {
            case Condition.NEW: return 'bg-green-100 text-green-800 border-green-200';
            case Condition.GOOD: return 'bg-blue-100 text-blue-800 border-blue-200';
            case Condition.REGULAR: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case Condition.BAD: return 'bg-red-100 text-red-800 border-red-200';
            case Condition.PENDING: return 'bg-orange-100 text-orange-800 border-orange-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-12">
            <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h3 className="text-2xl font-bold text-gray-900">Estado de la Vivienda</h3>
                    <p className="text-sm text-gray-500">Comparativa Estado Actual vs. Esperado</p>
                </div>
                <div className="flex gap-2">
                     <select 
                        className="border-gray-300 border rounded-lg text-sm px-3 py-2 focus:ring-propietas-light focus:border-propietas-light"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="ALL">Todas las categorías</option>
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <button 
                        onClick={() => setIsFormOpen(!isFormOpen)}
                        className="bg-propietas-dark text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-900 transition"
                    >
                        + Agregar Ítem
                    </button>
                </div>
            </div>

            {isFormOpen && (
                <div className="bg-gray-50 p-6 border-b border-gray-200 animate-fade-in-down">
                    <h4 className="font-semibold text-gray-700 mb-3">Nuevo Elemento de Control</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Categoría</label>
                            <select 
                                className="w-full border-gray-300 rounded-md shadow-sm text-sm p-2"
                                value={newItemCategory}
                                onChange={(e) => setNewItemCategory(e.target.value as Category)}
                            >
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Nombre del ítem (Ej: Caldera Dual)</label>
                            <input 
                                type="text" 
                                className="w-full border-gray-300 rounded-md shadow-sm text-sm p-2"
                                value={newItemName}
                                onChange={(e) => setNewItemName(e.target.value)}
                                placeholder="Describir elemento..."
                            />
                        </div>
                    </div>
                    <button 
                        onClick={handleAddItem}
                        className="w-full bg-propietas-light text-white py-2 rounded-md font-medium hover:bg-cyan-600"
                    >
                        Guardar Elemento
                    </button>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ítem / Categoría</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detalle Técnico</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado Actual</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado Esperado</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notas / Observaciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredItems.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{item.item}</div>
                                    <div className="text-xs text-propietas-light font-medium">{item.category}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <input 
                                        type="text" 
                                        className="w-full text-xs border-transparent bg-transparent hover:bg-white hover:border-gray-300 focus:border-propietas-light rounded p-1 transition-all"
                                        value={item.technicalDetail}
                                        placeholder="Marca, Modelo, Cálculo..."
                                        onChange={(e) => onUpdateItem(item.id, { technicalDetail: e.target.value })}
                                    />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <select 
                                        className={`text-xs font-semibold rounded-full px-2 py-1 border ${getStatusColor(item.statusCurrent)} appearance-none cursor-pointer`}
                                        value={item.statusCurrent}
                                        onChange={(e) => onUpdateItem(item.id, { statusCurrent: e.target.value as Condition })}
                                    >
                                        {Object.values(Condition).map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                     <select 
                                        className={`text-xs font-semibold rounded-full px-2 py-1 border ${getStatusColor(item.statusExpected)} appearance-none cursor-pointer opacity-80`}
                                        value={item.statusExpected}
                                        onChange={(e) => onUpdateItem(item.id, { statusExpected: e.target.value as Condition })}
                                    >
                                        {Object.values(Condition).map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </td>
                                <td className="px-6 py-4">
                                     <textarea 
                                        className="w-full text-xs border-transparent bg-transparent hover:bg-white hover:border-gray-300 focus:border-propietas-light rounded p-1 transition-all resize-none"
                                        rows={2}
                                        value={item.notes}
                                        placeholder="Agregar nota..."
                                        onChange={(e) => onUpdateItem(item.id, { notes: e.target.value })}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default ChecklistSection;