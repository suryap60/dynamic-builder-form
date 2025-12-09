'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addField, reorderFields, saveForm, resetForm, updateFormName, toggleDarkMode } from '@/store/formSlice';
import { FieldType } from '@/store/types';
import FieldTypeButton from './FieldTypeButton';
import FormFieldItem from './FormFieldItem';
import FieldConfiguration from './FieldConfiguration';
import FormPreview from './FormPreview';
import SubmitButtonRules from './SubmitButtonRules';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Save, Download, Upload, RotateCcw, Edit2, Sun, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

export default function FormBuilder() {
  const dispatch = useAppDispatch();
  const { fields, formName, lastSaved, selectedFieldId, isDarkMode, conditionalRules } = useAppSelector(state => state.form);
  const [mounted, setMounted] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      dispatch(saveForm());
    }, 5000);
    return () => clearInterval(interval);
  }, [dispatch, mounted]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex(f => f.id === active.id);
      const newIndex = fields.findIndex(f => f.id === over.id);
      dispatch(reorderFields(arrayMove(fields, oldIndex, newIndex)));
    }
  };

  const handleAddField = (type: FieldType) => {
    dispatch(addField(type));
  };

  const handleSave = () => {
    dispatch(saveForm());
    toast.success('Form saved successfully!');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify({ fields, formName, conditionalRules }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${formName.replace(/\s+/g, '-').toLowerCase()}.json`;
    link.click();
    toast.success('Form exported successfully!');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          localStorage.setItem('formBuilderState', JSON.stringify({
            ...data,
            selectedFieldId: null,
            lastSaved: null,
            isDarkMode: false,
            conditionalRules: data.conditionalRules || []
          }));
          toast.success('Form imported successfully!');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } catch (error) {
          toast.error('Invalid JSON file. Please check the file format.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleReset = () => {
    toast.warning(
      <div>
        <p className="font-semibold mb-2">Reset Form?</p>
        <p className="text-sm mb-3">This action cannot be undone.</p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              dispatch(resetForm());
              toast.dismiss();
              toast.success('Form reset successfully!');
            }}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
          >
            Yes, Reset
          </button>
          <button
            onClick={() => toast.dismiss()}
            className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 text-sm"
          >
            Cancel
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeButton: false,
      }
    );
  };

  const bgClass = isDarkMode ? 'bg-gray-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-gray-200' : 'text-gray-900';
  const borderClass = isDarkMode ? 'border-gray-700' : 'border-gray-200';

  return (
    <div className={`min-h-screen ${bgClass} ${textClass}`}>
      {/* Header */}
      <header className={`border-b ${borderClass} px-3 sm:px-4 md:px-6 py-3 md:py-4`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-teal-500 rounded-lg flex items-center justify-center">
              <Edit2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <input
                type="text"
                value={formName}
                onChange={(e) => dispatch(updateFormName(e.target.value))}
                className={`text-base sm:text-xl font-bold bg-transparent border-none outline-none ${textClass} w-32 sm:w-auto`}
              />
              {mounted && (
                <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} hidden sm:block`}>
                  {fields.length} field{fields.length !== 1 ? 's' : ''} • Last updated: {lastSaved || 'Never'}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
            <button
              onClick={() => dispatch(toggleDarkMode())}
              className={`p-2 rounded-lg ${isDarkMode ? 'bg-gray-800 text-yellow-400' : 'bg-gray-100 text-gray-700'}`}
              title="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 text-sm"
            >
              <Save className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              onClick={handleImport}
              className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg text-sm ${
                isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'
              }`}
              title="Import"
            >
              <Download className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden md:inline">Import</span>
            </button>
            <button
              onClick={handleExport}
              className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg text-sm ${
                isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'
              }`}
              title="Export"
            >
              <Upload className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden md:inline">Export</span>
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-red-500 border border-red-500 rounded-lg hover:bg-red-50 text-sm"
              title="Reset"
            >
              <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden lg:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 min-h-screen">
        {/* Left Panel - Add Fields & Form Fields */}
        <div className={`lg:col-span-3 border-b lg:border-b-0 lg:border-r ${borderClass} overflow-y-auto max-h-96 lg:max-h-none`}>
          <div className="p-3 sm:p-4 md:p-6">
            <h2 className={`text-xs font-semibold mb-3 md:mb-4 uppercase tracking-wide ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Add Field
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2 mb-6 md:mb-8">
              <FieldTypeButton type="text" onClick={() => handleAddField('text')} isDarkMode={isDarkMode} />
              <FieldTypeButton type="email" onClick={() => handleAddField('email')} isDarkMode={isDarkMode} />
              <FieldTypeButton type="number" onClick={() => handleAddField('number')} isDarkMode={isDarkMode} />
              <FieldTypeButton type="date" onClick={() => handleAddField('date')} isDarkMode={isDarkMode} />
              <FieldTypeButton type="checkbox" onClick={() => handleAddField('checkbox')} isDarkMode={isDarkMode} />
              <FieldTypeButton type="radio" onClick={() => handleAddField('radio')} isDarkMode={isDarkMode} />
              <FieldTypeButton type="dropdown" onClick={() => handleAddField('dropdown')} isDarkMode={isDarkMode} />
            </div>

            <h2 className={`text-xs font-semibold mb-3 md:mb-4 uppercase tracking-wide ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Form Fields {mounted && `(${fields.length})`}
            </h2>
            {mounted ? (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2 max-h-64 lg:max-h-none overflow-y-auto">
                    {fields.map(field => (
                      <FormFieldItem
                        key={field.id}
                        field={field}
                        isSelected={field.id === selectedFieldId}
                        isDarkMode={isDarkMode}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            ) : (
              <div className={`text-center py-4 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Loading...
              </div>
            )}
          </div>
        </div>

        {/* Middle Panel - Field Configuration */}
        <div className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r ${borderClass} overflow-y-auto`}>
          <div className="p-3 sm:p-4 md:p-6">
            <h2 className={`text-xs font-semibold mb-3 md:mb-4 uppercase tracking-wide ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Field Configuration
            </h2>
          </div>
          {mounted ? (
            <>
              <FieldConfiguration />
              <SubmitButtonRules />
            </>
          ) : (
            <div className={`p-4 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Loading...
            </div>
          )}
        </div>

        {/* Right Panel - Live Preview */}
        <div className="lg:col-span-5">
          {mounted ? (
            <FormPreview />
          ) : (
            <div className={`p-8 text-center ${isDarkMode ? 'text-gray-400 bg-gray-900' : 'text-gray-500 bg-gray-50'}`}>
              Loading preview...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
