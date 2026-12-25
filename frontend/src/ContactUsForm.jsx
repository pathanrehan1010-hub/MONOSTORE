// import React from 'react'

import { useState } from "react";

const  ContactUsForm = () => {
    const [email, setEmail] = useState("");
    const [Password, setPassword] = useState("");

    const [form, setForm] = useState({ email: "", Password: ""});

  return (
    <div>
        <h3>Login Form</h3>
        <form className="mt-4">
            <label className="mr-2">Email</label>
            <input className="border-2 border-black mb-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <br /> 
             <label className="mr-2">Password</label>
            <input className="border-2 border-black" type="Password"/>
        </form>
    </div>
  );
};

 export default ContactUsForm;
