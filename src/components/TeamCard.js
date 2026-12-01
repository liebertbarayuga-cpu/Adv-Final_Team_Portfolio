import Image from "next/image";

export default function TeamCard({ member, onSelect }) {
  return (
    <li>
      <button type="button" className="team-card" onClick={onSelect}>
        <span className="team-photo">
          <Image
            src={member.photo}
            alt=""
            fill
            sizes="(max-width: 600px) 45vw, (max-width: 1000px) 30vw, 260px"
          />
        </span>
        <span className="team-name">{member.name}</span>
        <span className="team-role">{member.role}</span>
        <span className="sr-only">. Open profile</span>
      </button>
    </li>
  );
}
