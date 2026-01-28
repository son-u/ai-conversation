import { useState, ReactNode } from 'react';
import type { Suggestion } from '../types';
import { FiZap, FiThumbsUp, FiCheck, FiLoader, FiRefreshCw, FiCopy } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';
import { useStore } from '../store/useStore';

interface AISuggestionsProps {
    suggestions: Suggestion[];
    onSelectSuggestion: (suggestion: Suggestion) => void;
    onRefresh?: () => void;
}

const toneConfig: Record<string, { icon: ReactNode; label: string; bg: string }> = {
    professional: {
        icon: <FiZap className="suggestion-tone-icon" />,
        label: 'Professional',
        bg: 'tone-professional',
    },
    friendly: {
        icon: <FiThumbsUp className="suggestion-tone-icon" />,
        label: 'Friendly',
        bg: 'tone-friendly',
    },
    empathetic: {
        icon: <HiSparkles className="suggestion-tone-icon" />,
        label: 'Empathetic',
        bg: 'tone-empathetic',
    },
};

export function AISuggestions({ suggestions, onSelectSuggestion, onRefresh }: AISuggestionsProps) {
    const { isLoadingSuggestions } = useStore();
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const handleSelect = (suggestion: Suggestion, index: number) => {
        setSelectedIndex(index);
        onSelectSuggestion(suggestion);
        setTimeout(() => setSelectedIndex(null), 1500);
    };

    const handleCopy = (text: string, index: number, e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    if (isLoadingSuggestions) {
        return (
            <div className="ai-suggestions-panel">
                <div className="ai-suggestions-header">
                    <div className="ai-header-left">
                        <div className="ai-icon-wrapper">
                            <HiSparkles className="ai-icon" />
                        </div>
                        <span className="ai-header-title">AI Suggestions</span>
                    </div>
                    <FiLoader className="ai-loading-spinner" />
                </div>
                <div className="suggestions-list">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="suggestion-skeleton">
                            <div className="skeleton-icon"></div>
                            <div className="skeleton-content">
                                <div className="skeleton-line skeleton-short"></div>
                                <div className="skeleton-line skeleton-long"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (suggestions.length === 0) {
        return (
            <div className="ai-suggestions-panel">
                <div className="ai-suggestions-header">
                    <div className="ai-header-left">
                        <div className="ai-icon-wrapper">
                            <HiSparkles className="ai-icon" />
                        </div>
                        <span className="ai-header-title">AI Suggestions</span>
                    </div>
                </div>
                <div className="suggestions-empty">
                    <HiSparkles className="empty-ai-icon" />
                    <p className="empty-ai-text">Send a message to get AI suggestions</p>
                    <span className="empty-ai-hint">Our AI analyzes conversations and provides contextual replies</span>
                </div>
            </div>
        );
    }

    return (
        <div className="ai-suggestions-panel">
            <div className="ai-suggestions-header">
                <div className="ai-header-left">
                    <div className="ai-icon-wrapper">
                        <HiSparkles className="ai-icon" />
                    </div>
                    <span className="ai-header-title">AI Suggestions</span>
                    <span className="ai-suggestion-count">{suggestions.length}</span>
                </div>
                {onRefresh && (
                    <button onClick={onRefresh} className="ai-refresh-btn">
                        <FiRefreshCw className="refresh-icon" />
                        <span>Refresh</span>
                    </button>
                )}
            </div>

            <div className="suggestions-list">
                {suggestions.map((suggestion, index) => {
                    const tone = toneConfig[suggestion.tone] || toneConfig.professional;
                    const isSelected = selectedIndex === index;
                    const isCopied = copiedIndex === index;

                    return (
                        <div
                            key={index}
                            onClick={() => handleSelect(suggestion, index)}
                            className={`suggestion-card ${isSelected ? 'suggestion-selected' : ''}`}
                            role="button"
                            tabIndex={0}
                        >
                            <div className="suggestion-content">
                                <div className={`suggestion-tone-badge ${tone.bg}`}>
                                    {isSelected ? <FiCheck className="suggestion-tone-icon" /> : tone.icon}
                                </div>
                                <div className="suggestion-body">
                                    <div className="suggestion-meta">
                                        <span className="suggestion-tone-label">{tone.label}</span>
                                        <span className="suggestion-confidence">
                                            {(suggestion.confidence * 100).toFixed(0)}% match
                                        </span>
                                    </div>
                                    <p className="suggestion-text">{suggestion.text}</p>
                                </div>
                            </div>
                            <button
                                onClick={(e) => handleCopy(suggestion.text, index, e)}
                                className="copy-btn"
                                title="Copy to clipboard"
                            >
                                {isCopied ? <FiCheck className="copy-icon copied" /> : <FiCopy className="copy-icon" />}
                            </button>
                        </div>
                    );
                })}
            </div>

            <div className="suggestions-footer">
                <span className="footer-hint">Click to use as reply • AI-powered by local LLM</span>
            </div>
        </div>
    );
}
