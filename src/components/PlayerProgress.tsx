import "../styles/player-progress.css";

type Props = { progress: number; label: string } & (
  { onSeek: (value: number) => void; chapterPositions?: number[]; markers?: never; active?: never; onSelect?: never } |
  { markers: string[]; active: number; onSelect: (index: number) => void; onSeek?: never }
);

export default function PlayerProgress(props: Props) {
  const { progress, label } = props;
  if (props.markers) return <div className="player-progress player-progress-markers" role="group" aria-label={label}>
    <div className="player-progress-rail"><div className="player-progress-fill" style={{ width: `${progress * 100}%` }} />
      {props.markers.map((marker, index) => <button type="button" key={`${index}-${marker}`} className={index === props.active ? "is-active" : ""} style={{ left: `${props.markers.length > 1 ? index / (props.markers.length - 1) * 100 : 0}%` }} onClick={() => props.onSelect(index)} aria-label={`${index + 1} of ${props.markers.length}: ${marker}`} aria-current={index === props.active ? "step" : undefined} title={marker}><span /></button>)}
    </div>
  </div>;
  return <div className="player-progress">
    <div className="player-progress-input"><input type="range" min="0" max="100" step="1" value={Math.round(progress * 100)} onChange={(event) => props.onSeek(Number(event.currentTarget.value))} aria-label={label} aria-valuetext={`${Math.round(progress * 100)}% read`} style={{ backgroundSize: `${progress * 100}% 5px, 100% 5px` }} />{props.chapterPositions && <div className="player-progress-chapters" aria-hidden="true">{props.chapterPositions.map((position, index) => <i key={index} style={{ left: `${position}%` }} />)}</div>}</div>
    <output>{Math.round(progress * 100)}%</output>
  </div>;
}
