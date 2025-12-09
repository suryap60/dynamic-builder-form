import { useAppSelector } from '@/store/hooks';
import { FormField, ConditionalRule } from '@/store/types';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export default function FormPreview() {
  const { fields, conditionalRules, isDarkMode } = useAppSelector(state => state.form);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [fieldVisibility, setFieldVisibility] = useState<Record<string, boolean>>({});
  const [fieldDisabled, setFieldDisabled] = useState<Record<string, boolean>>({});
  const [submitDisabled, setSubmitDisabled] = useState(false);

  // Helper function to evaluate a condition
  const evaluateCondition = (rule: ConditionalRule, sourceValue: any): boolean => {
    const numericSource = Number(sourceValue);
    const numericTarget = Number(rule.value);

    switch (rule.operator) {
      case 'equals':
        return String(sourceValue) === String(rule.value);
      case 'notEquals':
        return String(sourceValue) !== String(rule.value);
      case 'contains':
        return String(sourceValue || '').toLowerCase().includes(String(rule.value).toLowerCase());
      case 'greaterThan':
        return !isNaN(numericSource) && !isNaN(numericTarget) && numericSource > numericTarget;
      case 'lessThan':
        return !isNaN(numericSource) && !isNaN(numericTarget) && numericSource < numericTarget;
      default:
        return false;
    }
  };

  useEffect(() => {
    const visibility: Record<string, boolean> = {};
    const disabled: Record<string, boolean> = {};
    let shouldDisableSubmit = false;
    
    // Process field-specific rules
    fields.forEach(field => {
      const rules = conditionalRules.filter(r => r.targetFieldId === field.id);
      
      if (rules.length === 0) {
        visibility[field.id] = true;
        disabled[field.id] = false;
      } else {
        let shouldShow = true;
        let shouldDisable = false;

        rules.forEach(rule => {
          const sourceValue = formData[rule.sourceFieldId];
          const conditionMet = evaluateCondition(rule, sourceValue);

          if (rule.action === 'show') {
            shouldShow = shouldShow && conditionMet;
          } else if (rule.action === 'hide') {
            shouldShow = shouldShow && !conditionMet;
          } else if (rule.action === 'enable') {
            shouldDisable = shouldDisable || !conditionMet;
          } else if (rule.action === 'disable') {
            shouldDisable = shouldDisable || conditionMet;
          }
        });
        
        visibility[field.id] = shouldShow;
        disabled[field.id] = shouldDisable;
      }
    });

    // Check for submit button rules (targetFieldId === 'submit-button')
    const submitRules = conditionalRules.filter(r => r.targetFieldId === 'submit-button');
    submitRules.forEach(rule => {
      const sourceValue = formData[rule.sourceFieldId];
      const conditionMet = evaluateCondition(rule, sourceValue);

      if (rule.action === 'disable') {
        shouldDisableSubmit = shouldDisableSubmit || conditionMet;
      } else if (rule.action === 'enable') {
        shouldDisableSubmit = shouldDisableSubmit || !conditionMet;
      }
    });

    setFieldVisibility(visibility);
    setFieldDisabled(disabled);
    setSubmitDisabled(shouldDisableSubmit);
  }, [formData, fields, conditionalRules]);

  const handleChange = (fieldId: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  // Helper function to calculate age from date of birth
  const calculateAge = (dob: string): number => {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Helper function to validate age
  const validateAge = (dob: string, minAge?: number, maxAge?: number): { valid: boolean; message?: string } => {
    if (!dob) return { valid: true };
    
    const age = calculateAge(dob);
    
    if (minAge !== undefined && age < minAge) {
      return { valid: false, message: `You must be at least ${minAge} years old (current age: ${age})` };
    }
    
    if (maxAge !== undefined && age > maxAge) {
      return { valid: false, message: `You must be ${maxAge} years old or younger (current age: ${age})` };
    }
    
    return { valid: true };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate age fields
    for (const field of fields) {
      if (field.type === 'date' && (field.validation?.minAge || field.validation?.maxAge)) {
        const value = formData[field.id];
        const ageValidation = validateAge(value, field.validation.minAge, field.validation.maxAge);
        
        if (!ageValidation.valid) {
          toast.error(ageValidation.message || 'Age validation failed', {
            position: 'top-right',
          });
          return;
        }
      }
    }
    
    console.log('Form submitted:', formData);
    toast.success('Form submitted successfully! Check console for data.', {
      position: 'top-right',
    });
  };

  const inputClass = `w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border text-sm sm:text-base ${
    isDarkMode
      ? 'bg-gray-800 border-gray-700 text-gray-200'
      : 'bg-white border-gray-300 text-gray-900'
  }`;

  return (
    <div className={`p-4 sm:p-6 md:p-8 h-full overflow-y-auto ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h2 className={`text-sm sm:text-lg font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
          LIVE PREVIEW
        </h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-teal-500">Live</span>
        </div>
      </div>

      {fields.length === 0 ? (
        <div className={`text-center py-8 sm:py-12 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          Add fields to see preview
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 max-w-2xl mx-auto">
          {fields.map(field => {
            if (!fieldVisibility[field.id]) return null;

            return (
              <div key={field.id} className={fieldDisabled[field.id] ? 'opacity-50' : ''}>
                <label className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? 'text-gray-200' : 'text-gray-900'
                }`}>
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                  {fieldDisabled[field.id] && <span className="text-gray-400 ml-2 text-xs">(Disabled)</span>}
                </label>
                
                {renderField(field, formData[field.id], (value) => handleChange(field.id, value), inputClass, fieldDisabled[field.id])}
                
                {/* Show age calculation for date fields with age validation */}
                {field.type === 'date' && formData[field.id] && (field.validation?.minAge || field.validation?.maxAge) && (
                  <div className={`text-xs mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Age: {calculateAge(formData[field.id])} years old
                    {field.validation?.minAge && ` (min: ${field.validation.minAge})`}
                    {field.validation?.maxAge && ` (max: ${field.validation.maxAge})`}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="submit"
            disabled={submitDisabled}
            className={`w-full font-medium py-2 sm:py-3 px-4 sm:px-6 rounded-lg transition-colors text-sm sm:text-base ${
              submitDisabled
                ? 'bg-gray-400 cursor-not-allowed opacity-50'
                : 'bg-teal-500 hover:bg-teal-600 text-white'
            }`}
          >
            {submitDisabled ? 'Submit Disabled' : 'Submit Form'}
          </button>
        </form>
      )}
    </div>
  );
}

function renderField(field: FormField, value: any, onChange: (value: any) => void, inputClass: string, isDisabled: boolean = false) {
  switch (field.type) {
    case 'text':
    case 'email':
      return (
        <input
          type={field.type}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          disabled={isDisabled}
          className={inputClass}
        />
      );
    
    case 'number':
      return (
        <input
          type="number"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          disabled={isDisabled}
          min={field.validation?.min}
          max={field.validation?.max}
          className={inputClass}
        />
      );
    
    case 'date':
      return (
        <input
          type="date"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          required={field.required}
          disabled={isDisabled}
          className={inputClass}
        />
      );
    
    case 'checkbox':
      return (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={value || false}
            onChange={(e) => onChange(e.target.checked)}
            required={field.required}
            disabled={isDisabled}
            className="w-4 h-4 text-teal-500 rounded"
          />
          <span className="text-sm">{field.placeholder || 'Check this box'}</span>
        </div>
      );
    
    case 'radio':
      return (
        <div className="space-y-2">
          {field.options?.map((option, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="radio"
                name={field.id}
                value={option}
                checked={value === option}
                onChange={(e) => onChange(e.target.value)}
                required={field.required}
                disabled={isDisabled}
                className="w-4 h-4 text-teal-500"
              />
              <span className="text-sm">{option}</span>
            </div>
          ))}
        </div>
      );
    
    case 'dropdown':
      return (
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          required={field.required}
          disabled={isDisabled}
          className={inputClass}
        >
          <option value="">Select an option</option>
          {field.options?.map((option, index) => (
            <option key={index} value={option}>{option}</option>
          ))}
        </select>
      );
    
    default:
      return null;
  }
}
