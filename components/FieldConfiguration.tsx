import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateField, addConditionalRule, updateConditionalRule, deleteConditionalRule } from '@/store/formSlice';
import { ConditionalRule } from '@/store/types';
import { Plus, X } from 'lucide-react';

export default function FieldConfiguration() {
  const dispatch = useAppDispatch();
  const { fields, selectedFieldId, conditionalRules, isDarkMode } = useAppSelector(state => state.form);
  const selectedField = fields.find(f => f.id === selectedFieldId);

  if (!selectedField) {
    return (
      <div className={`p-4 sm:p-6 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
        Select a field to configure
      </div>
    );
  }

  const fieldRules = conditionalRules.filter(r => r.targetFieldId === selectedFieldId);

  const handleUpdate = (updates: any) => {
    dispatch(updateField({ id: selectedField.id, updates }));
  };

  const handleAddRule = () => {
    const newRule: ConditionalRule = {
      id: `rule-${Date.now()}`,
      action: 'show',
      targetFieldId: selectedField.id,
      sourceFieldId: fields[0]?.id || '',
      operator: 'equals',
      value: '',
    };
    dispatch(addConditionalRule(newRule));
  };

  const handleDeleteRule = (ruleId: string) => {
    dispatch(deleteConditionalRule(ruleId));
  };

  const inputClass = `w-full px-2 sm:px-3 py-2 rounded-lg border text-sm ${
    isDarkMode
      ? 'bg-gray-800 border-gray-700 text-gray-200'
      : 'bg-gray-50 border-gray-300 text-gray-900'
  }`;

  const labelClass = `block text-xs font-medium mb-1 sm:mb-2 uppercase tracking-wide ${
    isDarkMode ? 'text-gray-400' : 'text-gray-600'
  }`;

  return (
    <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 overflow-y-auto h-full">
      <div>
        <h3 className={`text-xs sm:text-sm font-semibold mb-3 sm:mb-4 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
          Basic Settings
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Label</label>
            <input
              type="text"
              value={selectedField.label}
              onChange={(e) => handleUpdate({ label: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Placeholder</label>
            <input
              type="text"
              value={selectedField.placeholder || ''}
              onChange={(e) => handleUpdate({ placeholder: e.target.value })}
              placeholder="Enter placeholder text..."
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="required"
              checked={selectedField.required}
              onChange={(e) => handleUpdate({ required: e.target.checked })}
              className="w-4 h-4 text-teal-500 rounded"
            />
            <label htmlFor="required" className={`text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
              Required field
            </label>
          </div>
        </div>
      </div>

      {(selectedField.type === 'radio' || selectedField.type === 'dropdown') && (
        <div>
          <label className={labelClass}>Options</label>
          <div className="space-y-2">
            {selectedField.options?.map((option, index) => (
              <input
                key={index}
                type="text"
                value={option}
                onChange={(e) => {
                  const newOptions = [...(selectedField.options || [])];
                  newOptions[index] = e.target.value;
                  handleUpdate({ options: newOptions });
                }}
                className={inputClass}
              />
            ))}
            <button
              onClick={() => {
                const newOptions = [...(selectedField.options || []), `Option ${(selectedField.options?.length || 0) + 1}`];
                handleUpdate({ options: newOptions });
              }}
              className="text-sm text-teal-500 hover:text-teal-600"
            >
              + Add Option
            </button>
          </div>
        </div>
      )}

      <div>
        <h3 className={`text-xs sm:text-sm font-semibold mb-3 sm:mb-4 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
          Validation
        </h3>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className={labelClass}>Min Length</label>
            <input
              type="number"
              value={selectedField.validation?.min || 0}
              onChange={(e) => handleUpdate({
                validation: { ...selectedField.validation, min: parseInt(e.target.value) || 0 }
              })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Max Length</label>
            <input
              type="number"
              value={selectedField.validation?.max || 100}
              onChange={(e) => handleUpdate({
                validation: { ...selectedField.validation, max: parseInt(e.target.value) || 100 }
              })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className={labelClass}>Regex Pattern</label>
          <input
            type="text"
            value={selectedField.validation?.regex || ''}
            onChange={(e) => handleUpdate({
              validation: { ...selectedField.validation, regex: e.target.value }
            })}
            placeholder="^[a-zA-Z]+$"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Custom Error Message</label>
          <input
            type="text"
            value={selectedField.validation?.customError || ''}
            onChange={(e) => handleUpdate({
              validation: { ...selectedField.validation, customError: e.target.value }
            })}
            placeholder="Please enter a valid value"
            className={inputClass}
          />
        </div>

        {selectedField.type === 'date' && (
          <div className="mt-4 pt-4 border-t border-gray-300 dark:border-gray-700">
            <h4 className={`text-xs font-semibold mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Age Validation (Date of Birth)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Min Age</label>
                <input
                  type="number"
                  value={selectedField.validation?.minAge || ''}
                  onChange={(e) => handleUpdate({
                    validation: { ...selectedField.validation, minAge: parseInt(e.target.value) || undefined }
                  })}
                  placeholder="e.g., 18"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Max Age</label>
                <input
                  type="number"
                  value={selectedField.validation?.maxAge || ''}
                  onChange={(e) => handleUpdate({
                    validation: { ...selectedField.validation, maxAge: parseInt(e.target.value) || undefined }
                  })}
                  placeholder="e.g., 65"
                  className={inputClass}
                />
              </div>
            </div>
            <div className={`text-xs mt-2 p-2 rounded ${
              isDarkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'
            }`}>
              💡 Age is calculated from the selected date of birth
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h3 className={`text-xs sm:text-sm font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
            Conditional Logic
          </h3>
          <button
            onClick={handleAddRule}
            className="flex items-center gap-1 text-xs text-teal-500 hover:text-teal-600"
          >
            <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Add Rule</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>

        {fieldRules.length === 0 ? (
          <div className={`text-xs text-center py-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            No rules yet. Click "Add Rule" to create one.
          </div>
        ) : (
          <div className="space-y-3">
            {fieldRules.map((rule, index) => (
              <ConditionalRuleEditor
                key={rule.id}
                rule={rule}
                index={index}
                fields={fields}
                onDelete={() => handleDeleteRule(rule.id)}
                isDarkMode={isDarkMode}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ConditionalRuleEditor({ rule, index, fields, onDelete, isDarkMode }: any) {
  const dispatch = useAppDispatch();

  const handleUpdate = (updates: any) => {
    dispatch(updateConditionalRule({ id: rule.id, updates }));
  };

  const selectClass = `w-full px-3 py-2 rounded-lg border text-sm ${
    isDarkMode
      ? 'bg-gray-800 border-gray-700 text-gray-200'
      : 'bg-gray-50 border-gray-300 text-gray-900'
  }`;

  return (
    <div className={`p-3 rounded-lg border ${
      isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Rule {index + 1}
        </span>
        <button onClick={onDelete} className="text-red-500 hover:text-red-600">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2">
        <select
          value={rule.action}
          onChange={(e) => handleUpdate({ action: e.target.value })}
          className={selectClass}
        >
          <option value="show">Show this field</option>
          <option value="hide">Hide this field</option>
          <option value="enable">Enable this field</option>
          <option value="disable">Disable this field</option>
        </select>

        <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>when</div>

        <select
          value={rule.sourceFieldId}
          onChange={(e) => handleUpdate({ sourceFieldId: e.target.value })}
          className={selectClass}
        >
          {fields.map((f: any) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>

        <select
          value={rule.operator}
          onChange={(e) => handleUpdate({ operator: e.target.value })}
          className={selectClass}
        >
          <option value="equals">equals</option>
          <option value="notEquals">not equals</option>
          <option value="contains">contains</option>
          <option value="greaterThan">greater than</option>
          <option value="lessThan">less than</option>
        </select>

        <input
          type="text"
          value={rule.value}
          onChange={(e) => handleUpdate({ value: e.target.value })}
          placeholder="Value..."
          className={selectClass}
        />
      </div>
    </div>
  );
}
