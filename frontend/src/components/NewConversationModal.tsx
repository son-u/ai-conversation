import { useState } from 'react';
import { FiX, FiUser, FiMail, FiPhone, FiMessageSquare, FiLoader, FiGlobe, FiChevronDown, FiCheck } from 'react-icons/fi';
import { BsWhatsapp } from 'react-icons/bs';
import { RiRobot2Line } from 'react-icons/ri';

interface NewConversationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: {
        customerName: string;
        customerEmail?: string;
        customerPhone?: string;
        channel?: string;
    }) => void;
}

const channelOptions = [
    { value: 'webchat', label: 'Web Chat', icon: FiGlobe, color: '#8b5cf6' },
    { value: 'email', label: 'Email', icon: FiMail, color: '#3b82f6' },
    { value: 'whatsapp', label: 'WhatsApp', icon: BsWhatsapp, color: '#22c55e' },
    { value: 'demo', label: 'Demo', icon: RiRobot2Line, color: '#f59e0b' },
];

export function NewConversationModal({ isOpen, onClose, onSubmit }: NewConversationModalProps) {
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [channel, setChannel] = useState('webchat');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isChannelOpen, setIsChannelOpen] = useState(false);

    if (!isOpen) return null;

    const selectedChannel = channelOptions.find(c => c.value === channel) || channelOptions[0];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerName.trim()) return;

        setIsSubmitting(true);
        try {
            await onSubmit({
                customerName: customerName.trim(),
                customerEmail: customerEmail.trim() || undefined,
                customerPhone: customerPhone.trim() || undefined,
                channel,
            });
            setCustomerName('');
            setCustomerEmail('');
            setCustomerPhone('');
            setChannel('webchat');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handleChannelSelect = (value: string) => {
        setChannel(value);
        setIsChannelOpen(false);
    };

    return (
        <div
            className="modal-overlay"
            onClick={handleBackdropClick}
        >
            <div className="modal-container animate-slide-up">
                {/* Header */}
                <div className="modal-header">
                    <div className="modal-header-content">
                        <div className="modal-icon">
                            <FiMessageSquare className="modal-icon-svg" />
                        </div>
                        <div>
                            <h2 className="modal-title">New Conversation</h2>
                            <p className="modal-subtitle">Start a new customer chat</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="modal-close-btn"
                        type="button"
                    >
                        <FiX className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="modal-body">
                    {/* Customer Name */}
                    <div className="form-group">
                        <label className="form-label">
                            Customer Name <span className="text-red-500">*</span>
                        </label>
                        <div className="input-wrapper">
                            <FiUser className="input-icon" />
                            <input
                                type="text"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Enter customer name"
                                className="modal-input"
                                required
                                autoFocus
                            />
                        </div>
                    </div>

                    {/* Customer Email */}
                    <div className="form-group">
                        <label className="form-label">
                            Email <span className="text-gray-400">(optional)</span>
                        </label>
                        <div className="input-wrapper">
                            <FiMail className="input-icon" />
                            <input
                                type="email"
                                value={customerEmail}
                                onChange={(e) => setCustomerEmail(e.target.value)}
                                placeholder="customer@example.com"
                                className="modal-input"
                            />
                        </div>
                    </div>

                    {/* Customer Phone */}
                    <div className="form-group">
                        <label className="form-label">
                            Phone <span className="text-gray-400">(optional)</span>
                        </label>
                        <div className="input-wrapper">
                            <FiPhone className="input-icon" />
                            <input
                                type="tel"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                                placeholder="+1 234 567 8900"
                                className="modal-input"
                            />
                        </div>
                    </div>

                    {/* Channel - Custom Dropdown */}
                    <div className="form-group">
                        <label className="form-label">Channel</label>
                        <div className="channel-dropdown-container">
                            <button
                                type="button"
                                onClick={() => setIsChannelOpen(!isChannelOpen)}
                                className="channel-dropdown-trigger"
                            >
                                <div className="channel-dropdown-selected">
                                    <div
                                        className="channel-icon-wrapper"
                                        style={{ backgroundColor: `${selectedChannel.color}15` }}
                                    >
                                        <selectedChannel.icon
                                            className="channel-icon"
                                            style={{ color: selectedChannel.color }}
                                        />
                                    </div>
                                    <span className="channel-label">{selectedChannel.label}</span>
                                </div>
                                <FiChevronDown
                                    className={`channel-chevron ${isChannelOpen ? 'channel-chevron-open' : ''}`}
                                />
                            </button>

                            {isChannelOpen && (
                                <div className="channel-dropdown-menu">
                                    {channelOptions.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => handleChannelSelect(option.value)}
                                            className={`channel-dropdown-option ${channel === option.value ? 'channel-dropdown-option-selected' : ''}`}
                                        >
                                            <div className="channel-dropdown-selected">
                                                <div
                                                    className="channel-icon-wrapper"
                                                    style={{ backgroundColor: `${option.color}15` }}
                                                >
                                                    <option.icon
                                                        className="channel-icon"
                                                        style={{ color: option.color }}
                                                    />
                                                </div>
                                                <span className="channel-label">{option.label}</span>
                                            </div>
                                            {channel === option.value && (
                                                <FiCheck className="channel-check" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="modal-actions">
                        <button
                            type="button"
                            onClick={onClose}
                            className="modal-btn-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!customerName.trim() || isSubmitting}
                            className="modal-btn-primary"
                        >
                            {isSubmitting ? (
                                <>
                                    <FiLoader className="w-4 h-4 animate-spin" />
                                    <span>Creating...</span>
                                </>
                            ) : (
                                <span>Create Conversation</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
