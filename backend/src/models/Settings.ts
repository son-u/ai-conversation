import mongoose, { Document, Schema } from 'mongoose';

export interface ISettings extends Document {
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
    analysisDelay: number;
}

const SettingsSchema = new Schema({
    intentDetectionEnabled: { type: Boolean, default: true },
    sentimentAnalysisEnabled: { type: Boolean, default: true },
    replySuggestionsEnabled: { type: Boolean, default: true },
    autoAnalyzeMessages: { type: Boolean, default: true },

    intentConfidenceThreshold: { type: Number, default: 0.7 },
    sentimentPositiveThreshold: { type: Number, default: 0.2 },
    sentimentNegativeThreshold: { type: Number, default: -0.2 },
    suggestionMinConfidence: { type: Number, default: 0.6 },

    preferredModel: { type: String, enum: ['huggingface', 'ollama', 'rule-based'], default: 'huggingface' },
    maxSuggestions: { type: Number, default: 3 },
    analysisDelay: { type: Number, default: 500 }
}, {
    timestamps: true
});

export const Settings = mongoose.model<ISettings>('Settings', SettingsSchema);
