// File 1: Agent.java
package com.example.demo;

public class Agent {
    private String name;
    private double balance;
    private String location;
    private boolean isEvicted;

    public Agent(String name, double balance, String location) {
        this.name = name;
        this.balance = balance;
        this.location = location;
        this.isEvicted = false;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getBalance() { return balance; }
    public void setBalance(double balance) { this.balance = balance; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public boolean isEvicted() { return isEvicted; }
    public void setEvicted(boolean evicted) { isEvicted = evicted; }
}