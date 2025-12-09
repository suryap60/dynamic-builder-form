import { FieldType } from '@/store/types';
import { Type, Mail, Hash, Calendar, CheckSquare, Circle, ChevronDown } from 'lucide-react';

interface FieldTypeButtonProps {
  type: FieldType;
  onClick: () => void;
  isDarkMode: boolean;
}

const fieldIcons: Record<FieldType, React.ReactNode> = {
  text: <Type className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  number: <Hash className="w-4 h-4" />,
  date: <Calendar className="w-4 h-4" />,
  checkbox: <CheckSquare className="w-4 h-4" />,
  radio: <Circle className="w-4 h-4" />,
  dropdown: <ChevronDown className="w-4 h-4" />,
};

const fieldLabels: Record<FieldType, string> = {
  text: 'Text',
  email: 'Email',
  number: 'Number',
  date: 'Date',
  checkbox: 'Checkbox',
  radio: 'Radio Group',
  dropdown: 'Dropdown',
};

export default function FieldTypeButton({ type, onClick, isDarkMode }: FieldTypeButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-2 sm:py-3 rounded-lg transition-colors ${
        isDarkMode
          ? 'bg-gray-800 hover:bg-gray-700 text-gray-200'
          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      }`}
    >
      <span className="flex-shrink-0">{fieldIcons[type]}</span>
      <span className="text-xs sm:text-sm font-medium truncate">{fieldLabels[type]}</span>
    </button>
  );
}
