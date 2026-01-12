import Link from "next/link";

export default function SignupButton({href = "/signup"}) {
    return (
        <Link href={href} className="btn primary">Sign Up</Link>
    )
}