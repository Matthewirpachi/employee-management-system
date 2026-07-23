package com.example.demo.security;

import java.security.MessageDigest;

public final class MessageDigestUtil {

    private MessageDigestUtil() {
    }

    public static boolean equals(byte[] first, byte[] second) {
        return MessageDigest.isEqual(first, second);
    }
}
