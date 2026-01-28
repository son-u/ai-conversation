import { useState, useEffect } from 'react';
import {
    FiZap,
    FiTarget,
    FiTrendingUp,
    FiMessageSquare,
    FiSliders,
    FiSave,
    FiRefreshCw,
    FiCheck,
    FiAlertCircle,
    FiInfo,
    FiCpu,
    FiLoader
} from 'react-icons/fi';
import { RiRobot2Line } from 'react-icons/ri';
import { settingsApi } from '../services/api';

interface AISettings {
    // Feature toggles
    intentDetectionEnabled: boolean;
    sentimentAnalysisEnabled: boolean;
    replySuggestionsEnabled: boolean;
    autoAnalyzeMessages: boolean;

    // Thresholds
    intentConfidenceThreshold: number;
    sentimentPositiveThreshold: number;
    sentimentNegativeThreshold: number;
    suggestionMinConfidence: number;

    // Model preferences
    preferredModel: 'huggingface' | 'ollama' | 'rule-based';
    maxSuggestions: number;
    analysisDelay: number; // ms delay before analyzing
}

const defaultSettings: AISettings = {
    intentDetectionEnabled: true,
    sentimentAnalysisEnabled: true,
    replySuggestionsEnabled: true,
    autoAnalyzeMessages: true,
    intentConfidenceThreshold: 0.7,
    sentimentPositiveThreshold: 0.2,
    sentimentNegativeThreshold: -0.2,
    suggestionMinConfidence: 0.6,
    preferredModel: 'huggingface',
    maxSuggestions: 3,
    analysisDelay: 500,
};

export function AISettingsPage() {
    const [settings, setSettings] = useState<AISettings>(defaultSettings);
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);
    const [hasChanges, setHasChanges] = useState(false);

    // Load settings from localStorage on mount
    // Load settings from API on mount
    useEffect(() => {
        const loadSettings = async () => {
            try {
                const data = await settingsApi.get();
                if (data) {
                    setSettings(data);
                }
            } catch (error) {
                console.error('Failed to load settings:', error);
            }
        };
        loadSettings();
    }, []);

    const updateSetting = <K extends keyof AISettings>(key: K, value: AISettings[K]) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setHasChanges(true);
        setSaveMessage(null);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Save to API
            await settingsApi.update(settings);

            // Simulate API call delay (optional, but keep for UI feel)
            await new Promise(resolve => setTimeout(resolve, 500));

            setSaveMessage('Settings saved successfully!');
            setHasChanges(false);
        } catch (error) {
            setSaveMessage('Failed to save settings');
        } finally {
            setIsSaving(false);
        }
    };

    const handleReset = () => {
        setSettings(defaultSettings);
        setHasChanges(true);
        setSaveMessage(null);
    };

    return (
        <div className="ai-settings-page">
            {/* Header */}
            <div className="settings-header">
                <div className="settings-header-left">
                    <div className="settings-icon-wrapper">
                        <FiZap className="settings-main-icon" />
                    </div>
                    <div>
                        <h1 className="settings-title">AI Settings</h1>
                        <p className="settings-subtitle">Configure AI behavior and preferences</p>
                    </div>
                </div>
                <div className="settings-header-actions">
                    <button onClick={handleReset} className="settings-reset-btn" disabled={isSaving}>
                        <FiRefreshCw className="btn-icon-xs" />
                        Reset to Defaults
                    </button>
                    <button
                        onClick={handleSave}
                        className="settings-save-btn"
                        disabled={isSaving || !hasChanges}
                    >
                        {isSaving ? (
                            <FiLoader className="btn-icon-xs spinning" />
                        ) : (
                            <FiSave className="btn-icon-xs" />
                        )}
                        Save Changes
                    </button>
                </div>
            </div>

            {/* Save Message */}
            {saveMessage && (
                <div className={`settings-message ${saveMessage.includes('success') ? 'message-success' : 'message-error'}`}>
                    {saveMessage.includes('success') ? <FiCheck /> : <FiAlertCircle />}
                    {saveMessage}
                </div>
            )}

            <div className="settings-content">
                {/* Feature Toggles Section */}
                <div className="settings-section">
                    <div className="section-header">
                        <RiRobot2Line className="section-icon" />
                        <h2 className="section-title">AI Features</h2>
                    </div>
                    <p className="section-description">Enable or disable individual AI capabilities</p>

                    <div className="settings-grid">
                        <div className="setting-card">
                            <div className="setting-card-header">
                                <div className="setting-icon setting-icon-blue">
                                    <FiTarget />
                                </div>
                                <div className="setting-info">
                                    <h3 className="setting-name">Intent Detection</h3>
                                    <p className="setting-desc">Automatically detect customer intent (buying, support, complaint)</p>
                                </div>
                                <label className="toggle-switch">
                                    <input
                                        type="checkbox"
                                        checked={settings.intentDetectionEnabled}
                                        onChange={(e) => updateSetting('intentDetectionEnabled', e.target.checked)}
                                    />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>
                        </div>

                        <div className="setting-card">
                            <div className="setting-card-header">
                                <div className="setting-icon setting-icon-green">
                                    <FiTrendingUp />
                                </div>
                                <div className="setting-info">
                                    <h3 className="setting-name">Sentiment Analysis</h3>
                                    <p className="setting-desc">Track customer emotions and satisfaction levels</p>
                                </div>
                                <label className="toggle-switch">
                                    <input
                                        type="checkbox"
                                        checked={settings.sentimentAnalysisEnabled}
                                        onChange={(e) => updateSetting('sentimentAnalysisEnabled', e.target.checked)}
                                    />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>
                        </div>

                        <div className="setting-card">
                            <div className="setting-card-header">
                                <div className="setting-icon setting-icon-purple">
                                    <FiMessageSquare />
                                </div>
                                <div className="setting-info">
                                    <h3 className="setting-name">Reply Suggestions</h3>
                                    <p className="setting-desc">Generate AI-powered reply recommendations</p>
                                </div>
                                <label className="toggle-switch">
                                    <input
                                        type="checkbox"
                                        checked={settings.replySuggestionsEnabled}
                                        onChange={(e) => updateSetting('replySuggestionsEnabled', e.target.checked)}
                                    />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>
                        </div>

                        <div className="setting-card">
                            <div className="setting-card-header">
                                <div className="setting-icon setting-icon-orange">
                                    <FiZap />
                                </div>
                                <div className="setting-info">
                                    <h3 className="setting-name">Auto-Analyze Messages</h3>
                                    <p className="setting-desc">Automatically analyze new messages as they arrive</p>
                                </div>
                                <label className="toggle-switch">
                                    <input
                                        type="checkbox"
                                        checked={settings.autoAnalyzeMessages}
                                        onChange={(e) => updateSetting('autoAnalyzeMessages', e.target.checked)}
                                    />
                                    <span className="toggle-slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Thresholds Section */}
                <div className="settings-section">
                    <div className="section-header">
                        <FiSliders className="section-icon" />
                        <h2 className="section-title">Thresholds & Sensitivity</h2>
                    </div>
                    <p className="section-description">Fine-tune AI sensitivity and confidence levels</p>

                    <div className="threshold-grid">
                        <div className="threshold-card">
                            <div className="threshold-header">
                                <FiTarget className="threshold-icon" />
                                <div className="threshold-info">
                                    <h4 className="threshold-name">Intent Confidence</h4>
                                    <p className="threshold-desc">Minimum confidence to show intent labels</p>
                                </div>
                                <span className="threshold-value">{Math.round(settings.intentConfidenceThreshold * 100)}%</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={settings.intentConfidenceThreshold * 100}
                                onChange={(e) => updateSetting('intentConfidenceThreshold', Number(e.target.value) / 100)}
                                className="threshold-slider"
                            />
                            <div className="slider-labels">
                                <span>Low (30%)</span>
                                <span>High (90%)</span>
                            </div>
                        </div>

                        <div className="threshold-card">
                            <div className="threshold-header">
                                <FiTrendingUp className="threshold-icon text-green" />
                                <div className="threshold-info">
                                    <h4 className="threshold-name">Positive Sentiment</h4>
                                    <p className="threshold-desc">Threshold to classify as positive</p>
                                </div>
                                <span className="threshold-value">{settings.sentimentPositiveThreshold.toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="50"
                                value={settings.sentimentPositiveThreshold * 100}
                                onChange={(e) => updateSetting('sentimentPositiveThreshold', Number(e.target.value) / 100)}
                                className="threshold-slider slider-green"
                            />
                            <div className="slider-labels">
                                <span>0.00</span>
                                <span>0.50</span>
                            </div>
                        </div>

                        <div className="threshold-card">
                            <div className="threshold-header">
                                <FiTrendingUp className="threshold-icon text-red" style={{ transform: 'rotate(180deg)' }} />
                                <div className="threshold-info">
                                    <h4 className="threshold-name">Negative Sentiment</h4>
                                    <p className="threshold-desc">Threshold to classify as negative</p>
                                </div>
                                <span className="threshold-value">{settings.sentimentNegativeThreshold.toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min="-50"
                                max="0"
                                value={settings.sentimentNegativeThreshold * 100}
                                onChange={(e) => updateSetting('sentimentNegativeThreshold', Number(e.target.value) / 100)}
                                className="threshold-slider slider-red"
                            />
                            <div className="slider-labels">
                                <span>-0.50</span>
                                <span>0.00</span>
                            </div>
                        </div>

                        <div className="threshold-card">
                            <div className="threshold-header">
                                <FiMessageSquare className="threshold-icon" />
                                <div className="threshold-info">
                                    <h4 className="threshold-name">Suggestion Confidence</h4>
                                    <p className="threshold-desc">Minimum confidence for reply suggestions</p>
                                </div>
                                <span className="threshold-value">{Math.round(settings.suggestionMinConfidence * 100)}%</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={settings.suggestionMinConfidence * 100}
                                onChange={(e) => updateSetting('suggestionMinConfidence', Number(e.target.value) / 100)}
                                className="threshold-slider"
                            />
                            <div className="slider-labels">
                                <span>Low (30%)</span>
                                <span>High (90%)</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Model Configuration Section */}
                <div className="settings-section">
                    <div className="section-header">
                        <FiCpu className="section-icon" />
                        <h2 className="section-title">Model Configuration</h2>
                    </div>
                    <p className="section-description">Select AI providers and configure model behavior</p>

                    <div className="model-grid">
                        <div className="model-card">
                            <h4 className="model-card-title">Preferred AI Provider</h4>
                            <div className="model-options">
                                {[
                                    { value: 'huggingface', label: 'HuggingFace', desc: 'Cloud-based inference (recommended)' },
                                    { value: 'ollama', label: 'Ollama', desc: 'Local LLM (requires Ollama installed)' },
                                    { value: 'rule-based', label: 'Rule-Based', desc: 'Fast, no external dependencies' },
                                ].map((option) => (
                                    <label
                                        key={option.value}
                                        className={`model-option ${settings.preferredModel === option.value ? 'model-option-active' : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="preferredModel"
                                            value={option.value}
                                            checked={settings.preferredModel === option.value}
                                            onChange={(e) => updateSetting('preferredModel', e.target.value as AISettings['preferredModel'])}
                                        />
                                        <div className="model-option-content">
                                            <span className="model-option-label">{option.label}</span>
                                            <span className="model-option-desc">{option.desc}</span>
                                        </div>
                                        {settings.preferredModel === option.value && (
                                            <FiCheck className="model-check" />
                                        )}
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="model-card">
                            <h4 className="model-card-title">Suggestions Count</h4>
                            <p className="model-card-desc">Number of reply suggestions to generate</p>
                            <div className="number-input-group">
                                <button
                                    onClick={() => updateSetting('maxSuggestions', Math.max(1, settings.maxSuggestions - 1))}
                                    className="number-btn"
                                >
                                    -
                                </button>
                                <span className="number-value">{settings.maxSuggestions}</span>
                                <button
                                    onClick={() => updateSetting('maxSuggestions', Math.min(5, settings.maxSuggestions + 1))}
                                    className="number-btn"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        <div className="model-card">
                            <h4 className="model-card-title">Analysis Delay</h4>
                            <p className="model-card-desc">Wait time before analyzing new messages (ms)</p>
                            <div className="delay-options">
                                {[0, 250, 500, 1000, 2000].map((delay) => (
                                    <button
                                        key={delay}
                                        className={`delay-option ${settings.analysisDelay === delay ? 'delay-option-active' : ''}`}
                                        onClick={() => updateSetting('analysisDelay', delay)}
                                    >
                                        {delay === 0 ? 'Instant' : `${delay}ms`}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="info-banner">
                        <FiInfo className="info-icon" />
                        <div className="info-content">
                            <strong>Note:</strong> Changes to AI settings will apply to new messages only.
                            Existing message analysis will not be affected.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
