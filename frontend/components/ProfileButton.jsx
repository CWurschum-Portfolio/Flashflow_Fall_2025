import Link from "next/link";

export default function ProfileButton({href = "/profile"}) {
    return (
        <Link href={href} className="btn primary">Profile</Link>
    )
}