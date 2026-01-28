import { SignIn } from "@clerk/clerk-react";
import { RiRobot2Line } from 'react-icons/ri';

export function SignInPage() {
    return (
        <div className="login-page">
            <div className="login-background-shapes">
                <div className="shape shape-1"></div>
                <div className="shape shape-2"></div>
                <div className="shape shape-3"></div>
            </div>

            <div className="login-container-wrapper" style={{
                zIndex: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                maxWidth: '400px'
            }}>
                <div className="login-header">
                    <div className="login-logo-wrapper">
                        <img
                            src="/logo.jpeg"
                            alt="AI CRM"
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                borderRadius: '12px'
                            }}
                        />
                    </div>
                    <h1 className="login-title">Welcome Back</h1>
                    <p className="login-subtitle">Sign in to your AI CRM</p>
                </div>

                <SignIn
                    appearance={{
                        elements: {
                            rootBox: "w-full",
                            card: "shadow-none border border-gray-200 rounded-xl w-full",
                            headerTitle: "hidden",
                            headerSubtitle: "hidden",
                        },
                        layout: {
                            showOptionalFields: false,
                            socialButtonsPlacement: "bottom",
                            socialButtonsVariant: "blockButton"
                        }
                    }}
                />
            </div>
        </div>
    );
}
