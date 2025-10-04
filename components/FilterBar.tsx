'use client';

import { useState } from 'react';
import { Filter, X } from 'lucide-react';

interface FilterBarProps {
  onFiltersChange?: (filters: {
    difficulty?: string;
    maxTime?: number;
    dietTags?: string[];
  }) => void;
}

export default function FilterBar({ onFiltersChange }: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('');
  const [selectedMaxTime, setSelectedMaxTime] = useState<number | undefined>();
  const [selectedDietTags, setSelectedDietTags] = useState<string[]>([]);

  const difficulties = ['easy', 'medium', 'hard'];
  const timeOptions = [
    { label: '15 min', value: 15 },
    { label: '30 min', value: 30 },
    { label: '1 hour', value: 60 },
    { label: '2 hours', value: 120 },
  ];
  const dietTags = ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'keto', 'paleo'];

  const handleDietTagToggle = (tag: string) => {
    const newTags = selectedDietTags.includes(tag)
      ? selectedDietTags.filter(t => t !== tag)
      : [...selectedDietTags, tag];
    setSelectedDietTags(newTags);
    onFiltersChange?.({
      difficulty: selectedDifficulty || undefined,
      maxTime: selectedMaxTime,
      dietTags: newTags,
    });
  };

  const handleDifficultyChange = (difficulty: string) => {
    const newDifficulty = selectedDifficulty === difficulty ? '' : difficulty;
    setSelectedDifficulty(newDifficulty);
    onFiltersChange?.({
      difficulty: newDifficulty || undefined,
      maxTime: selectedMaxTime,
      dietTags: selectedDietTags,
    });
  };

  const handleTimeChange = (time: number) => {
    const newTime = selectedMaxTime === time ? undefined : time;
    setSelectedMaxTime(newTime);
    onFiltersChange?.({
      difficulty: selectedDifficulty || undefined,
      maxTime: newTime,
      dietTags: selectedDietTags,
    });
  };

  const clearAllFilters = () => {
    setSelectedDifficulty('');
    setSelectedMaxTime(undefined);
    setSelectedDietTags([]);
    onFiltersChange?.({});
  };

  const hasActiveFilters = selectedDifficulty || selectedMaxTime || selectedDietTags.length > 0;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Filter className="h-4 w-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                {(selectedDifficulty ? 1 : 0) + (selectedMaxTime ? 1 : 0) + selectedDietTags.length}
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-sm text-gray-600 hover:text-gray-900 flex items-center space-x-1"
            >
              <X className="h-4 w-4" />
              <span>Clear all</span>
            </button>
          )}
        </div>

        {isOpen && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Difficulty */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Difficulty</h3>
                <div className="flex flex-wrap gap-2">
                  {difficulties.map((difficulty) => (
                    <button
                      key={difficulty}
                      onClick={() => handleDifficultyChange(difficulty)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        selectedDifficulty === difficulty
                          ? 'bg-orange-500 text-white'
                          : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {difficulty}
                    </button>
                  ))}
                </div>
              </div>

              {/* Max Time */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Max Time</h3>
                <div className="flex flex-wrap gap-2">
                  {timeOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleTimeChange(option.value)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        selectedMaxTime === option.value
                          ? 'bg-orange-500 text-white'
                          : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Diet Tags */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Diet</h3>
                <div className="flex flex-wrap gap-2">
                  {dietTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => handleDietTagToggle(tag)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        selectedDietTags.includes(tag)
                          ? 'bg-orange-500 text-white'
                          : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
