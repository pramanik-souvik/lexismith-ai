type Props = {
  message: string;
  sender: "user" | "ai";
};

export default function ChatBubble({ message, sender }: Props) {
  return <div className={`chat-bubble ${sender}`}>{message}</div>;
}