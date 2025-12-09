import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addConditionalRule, deleteConditionalRule, updateConditionalRule } from '@/store/formSlice';
import { ConditionalRule } from '@/store/types';
import { Plus, X } from 'lucide-react';

export default function SubmitButtonRules() {
  const dispatch = useAppDispatch();
  const { fields, conditionalRules, isDarkMode } = useAppSelector(state => state.form);
  
  const submitRules = conditionalRules.filter(r => r.targetFieldId === 'submit-button');

  const handleAddRule = () => {
    if (fields.length === 0) {
      return;
    }
    
    const newRule: ConditionalRule = {
      id: `rule-${Date.now()}`,
      action: 'disable',
      targetFieldId: 'submit-button',
      sourceFieldId: fields[0]?.id || '',
      operator: 'lessThan',
      value: '18',
    };
    dispatch(addConditionalRule(newRule));
  };

  const handleDeleteRule = (ruleId: string) => {
    dispatch(deleteConditionalRule(ruleId));
  };

  const bgClass = isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300';
  const textClass = isDarkMode ? 'text-gray-200' : 'text-gray-900';

  return (
    <div className={`p-3 sm:p-4 md:p-6 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div>
          <h3 className={`text-xs sm:text-sm font-semibold ${textClass}`}>
            Submit Button Rules
          </h3>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Control when the submit button is enabled/disabled
          </p>
        </div>
        <button
          onClick={handleAddRule}
          disabled={fields.length === 0}
          className={`flex items-center gap-1 text-xs ${
            fields.length === 0
              ? 'text-gray-400 cursor-not-allowed'
              : 'text-teal-500 hover:text-teal-600'
          }`}
        >
          <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Add Rule</span>
        </button>
      </div>

      {submitRules.length === 0 ? (
        <div className={`text-xs text-center py-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
          {fields.length === 0 ? 'Add fields first to create rules' : 'No submit button rules yet'}
        </div>
      ) : (
        <div className="space-y-3">
          {submitRules.map((rule, index) => (
            <SubmitRuleEditor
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
  );
}

function SubmitRuleEditor({ rule, index, fields, onDelete, isDarkMode }: any) {
  const dispatch = useAppDispatch();

  const handleUpdate = (updates: any) => {
    dispatch(updateConditionalRule({ id: rule.id, updates }));
  };

  const selectClass = `w-full px-2 sm:px-3 py-2 rounded-lg border text-sm ${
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
          <option value="disable">Disable submit button</option>
          <option value="enable">Enable submit button</option>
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
          placeholder="Value (e.g., 18 for age)"
          className={selectClass}
        />

        <div className={`text-xs mt-2 p-2 rounded ${
          isDarkMode ? 'bg-gray-900 text-gray-400' : 'bg-gray-100 text-gray-600'
        }`}>
          💡 Example: Disable submit when age &lt; 18
        </div>
      </div>
    </div>
  );
}
