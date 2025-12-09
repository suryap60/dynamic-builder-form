import { FormField } from '@/store/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { selectField, deleteField } from '@/store/formSlice';

interface FormFieldItemProps {
  field: FormField;
  isSelected: boolean;
  isDarkMode: boolean;
}

export default function FormFieldItem({ field, isSelected, isDarkMode }: FormFieldItemProps) {
  const dispatch = useAppDispatch();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleClick = () => {
    dispatch(selectField(field.id));
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(deleteField(field.id));
  };

  const ruleCount = field.conditionalRules?.length || 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={handleClick}
      className={`relative p-2 sm:p-3 md:p-4 rounded-lg cursor-pointer transition-all ${
        isSelected
          ? isDarkMode
            ? 'bg-teal-900/30 border-2 border-teal-500'
            : 'bg-teal-50 border-2 border-teal-500'
          : isDarkMode
          ? 'bg-gray-800 border-2 border-transparent hover:border-gray-600'
          : 'bg-gray-50 border-2 border-transparent hover:border-gray-300'
      }`}
    >
      <div className="flex items-start gap-2 sm:gap-3">
        <button
          {...attributes}
          {...listeners}
          className={`mt-1 cursor-grab active:cursor-grabbing flex-shrink-0 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-400'
          }`}
        >
          <GripVertical className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-xs sm:text-sm truncate">{field.label}</div>
          <div className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {field.type.charAt(0).toUpperCase() + field.type.slice(1)} Input
          </div>
          {ruleCount > 0 && (
            <div className="text-xs mt-1 text-teal-500">
              🔗 {ruleCount} rule{ruleCount > 1 ? 's' : ''}
            </div>
          )}
        </div>
        <button
          onClick={handleDelete}
          className={`p-1 rounded hover:bg-red-100 flex-shrink-0 ${
            isDarkMode ? 'text-gray-400 hover:text-red-400' : 'text-gray-400 hover:text-red-600'
          }`}
        >
          <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
      </div>
    </div>
  );
}
