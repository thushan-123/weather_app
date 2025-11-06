import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, Button, Typography, Flex, message } from "antd";

const Login = () => {
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const error = searchParams.get("error");
        if (error === "auth_failed") {
            message.error("Authentication failed. Please try again.");
        }
    }, [searchParams]);

    const handleAuth0Login = () => {
        window.location.href = "http://localhost:9000/api/v1/user/auth0/login";
    };

    return (
        <div
            style={{
                minHeight: "100dvh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: `
                    radial-gradient(circle at 20% 20%, #dbeafe 0%, transparent 40%),
                    radial-gradient(circle at 80% 80%, #bfdbfe 0%, transparent 40%),
                    linear-gradient(135deg, #e0f2fe 0%, #ffffff 100%)
                `,
                backgroundAttachment: "fixed",
                overflow: "hidden",
                position: "relative",
            }}
        >
            {/* Subtle animated cloud shapes */}
            <div
                style={{
                    position: "absolute",
                    top: "10%",
                    left: "15%",
                    width: "200px",
                    height: "100px",
                    background: "rgba(255,255,255,0.7)",
                    borderRadius: "50%",
                    filter: "blur(30px)",
                    animation: "float 8s ease-in-out infinite alternate",
                }}
            />
            <div
                style={{
                    position: "absolute",
                    bottom: "10%",
                    right: "10%",
                    width: "250px",
                    height: "120px",
                    background: "rgba(255,255,255,0.6)",
                    borderRadius: "50%",
                    filter: "blur(40px)",
                    animation: "float 10s ease-in-out infinite alternate-reverse",
                }}
            />

            <Card
                style={{
                    width: "100%",
                    maxWidth: 420,
                    padding: "24px 20px",
                    boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
                    borderRadius: "16px",
                    textAlign: "center",
                    backdropFilter: "blur(10px)",
                    background: "rgba(255, 255, 255, 0.9)",
                    animation: "fadeIn 1s ease-out",
                    zIndex: 10,
                }}
            >
                <Flex vertical gap={8} align="center" style={{ marginBottom: 12 }}>
                    <Typography.Title
                        level={3}
                        style={{
                            margin: 0,
                            color: "#1e3a8a",
                            fontWeight: 700,
                        }}
                    >
                        Weather Assignment
                    </Typography.Title>
                    <Typography.Text type="secondary" style={{ fontSize: 15 }}>
                        Sign in with Auth0 to continue
                    </Typography.Text>
                </Flex>

                <Button
                    type="primary"
                    size="large"
                    onClick={handleAuth0Login}
                    block
                    style={{
                        marginTop: 24,
                        fontWeight: 500,
                        borderRadius: 8,
                        background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                        boxShadow: "0 4px 12px rgba(37,99,235,0.3)",
                    }}
                >
                    Login with Auth0
                </Button>
            </Card>

            <style>
                {`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes float {
                    from { transform: translateY(0); }
                    to { transform: translateY(-20px); }
                }
                `}
            </style>
        </div>
    );
};

export default Login;

