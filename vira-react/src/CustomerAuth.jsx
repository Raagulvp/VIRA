
import './App.css'

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function CustomerAuth() {
  const navigate = useNavigate()

  const [isRegister, setIsRegister] = useState(false)
  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')

  function handleChange(e) {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const endpoint = isRegister ? 'register' : 'login'

      const response = await fetch(
        `https://vira-38j4.onrender.com/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(customer),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      localStorage.setItem('viraCustomerToken', data.token)
      localStorage.setItem(
        'viraCustomer',
        JSON.stringify(data.customer)
      )

      setMessageType('success')
      setMessage(
        isRegister
          ? 'Account created successfully!'
          : 'Login successful!'
      )

      setTimeout(() => {
        navigate('/')
      }, 800)
    } catch (error) {
      setMessageType('error')
      setMessage(error.message || 'Unable to connect to server')
    } finally {
      setLoading(false)
    }
  }

  function switchMode(register) {
    setIsRegister(register)
    setMessage('')
  }

  return (
    <div className="vira-auth">

      <div className="vira-auth-left">
        <div className="vira-auth-brand">
          VIRA
          <span>STYLE · LIFESTYLE · YOU</span>
        </div>

        <div className="vira-auth-hero">
          <small>WELCOME TO VIRA</small>
          <h1>
            More than
            <strong>just shopping.</strong>
          </h1>
          <p>
            Discover your style. Explore what you love.
            Experience a world of products chosen for you.
          </p>
        </div>

        <div className="vira-auth-footer">
          © 2026 VIRA. ALL RIGHTS RESERVED.
        </div>
      </div>

      <div className="vira-auth-right">
        <div className="vira-auth-card">
          <div className="vira-auth-heading">
            <small>YOUR VIRA ACCOUNT</small>
            <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
            <p>
              {isRegister
                ? 'Join VIRA and discover something new.'
                : 'Sign in to continue your VIRA experience.'}
            </p>
          </div>

          <div className="vira-auth-tabs">
            <button
              type="button"
              className={!isRegister ? 'active' : ''}
              onClick={() => switchMode(false)}
            >
              LOGIN
            </button>

            <button
              type="button"
              className={isRegister ? 'active' : ''}
              onClick={() => switchMode(true)}
            >
              REGISTER
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="vira-auth-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={customer.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="vira-auth-field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={customer.phone}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            <div className="vira-auth-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={customer.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="vira-auth-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={customer.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>

            {message && (
              <div className={`vira-auth-message ${messageType}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="vira-auth-submit"
              disabled={loading}
            >
              {loading
                ? 'PLEASE WAIT...'
                : isRegister
                  ? 'CREATE ACCOUNT'
                  : 'SIGN IN'}
            </button>
          </form>

          <div className="vira-auth-bottom">
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => switchMode(!isRegister)}
            >
              {isRegister ? 'Login' : 'Register'}
            </button>
          </div>

          <div
            className="vira-auth-back"
            onClick={() => navigate('/')}
          >
            ← BACK TO SHOP
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerAuth
