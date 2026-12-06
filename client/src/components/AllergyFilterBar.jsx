import React from 'react';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

export default function AllergyFilterBar({ allergens, selectedAllergies, onToggleAllergy }) {
  const commonAllergens = [
    { id: 'alg_dairy', name: 'Dairy' },
    { id: 'alg_nuts', name: 'Nuts' },
    { id: 'alg_gluten', name: 'Gluten' },
    { id: 'alg_soy', name: 'Soy' },
    { id: 'alg_eggs', name: 'Eggs' },
    { id: 'alg_mustard', name: 'Mustard' }
  ];

  const list = allergens && allergens.length > 0 ? allergens : commonAllergens;

  return (
    <div className="py-2 px-3 bg-[#111114] border border-[#1e1e24] rounded-lg">
      <div className="flex items-center gap-1.5 mb-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-zinc-400" />
        <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
          Allergen warnings
        </span>
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {list.map((allergy) => {
          const isSelected = selectedAllergies.includes(allergy.id) || selectedAllergies.includes(allergy.name);
          return (
            <button
              key={allergy.id || allergy.name}
              type="button"
              onClick={() => onToggleAllergy(allergy.id || allergy.name)}
              className={`flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border interactive-chip ${
                isSelected
                  ? 'bg-amber-950/50 border-amber-500/60 text-amber-300 shadow-sm'
                  : 'bg-[#151518] border-[#232328] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {isSelected && <AlertTriangle className="w-2.5 h-2.5 text-amber-400" />}
              <span>{allergy.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
