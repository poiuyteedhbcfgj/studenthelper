import { openInYouTube } from '../utils/chatgpt';

export default function YouTubeLink({ href, children, className, title }) {
  const handleClick = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openInYouTube(href);
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      title={title || 'Open in the YouTube app on mobile or YouTube web on desktop'}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
