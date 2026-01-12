import Link from "next/link";

export default function LoginButton({href = "/login"}) {
    return (
        <Link href={href} className="btn primary">Login</Link>
    )
}