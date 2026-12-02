import { useEffect } from "react";
import axios from "axios";

export default function GithubCallback() {
    useEffect(() => {

        const connect = async () => {

            try {

                const params = new URLSearchParams(window.location.search);

                const code = params.get("code");

                if (!code) {
                    console.log("No llegó el code");
                    return;
                }

                console.log("Code:", code);

                const token = localStorage.getItem("token");

                console.log("Token:", token);

                const res = await axios.post(
                    "http://localhost:8000/api/github/connect",
                    { code },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                console.log("Respuesta:", res.data);

            } catch (error: any) {

                console.log(error);

                console.log(error.response);

                console.log(error.response?.data);

            }

        };

        connect();

    }, []);

    return <h1>Conectando GitHub...</h1>;
}