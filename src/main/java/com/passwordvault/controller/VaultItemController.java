package com.passwordvault.controller;

import com.passwordvault.entity.User;
import com.passwordvault.entity.VaultItem;
import com.passwordvault.repository.UserRepository;
import com.passwordvault.repository.VaultItemRepository;
import com.passwordvault.util.EncryptionUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/vault")
@RequiredArgsConstructor
public class VaultItemController {

    private final VaultItemRepository vaultItemRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        return userRepository.findByEmail("admin@gmail.com")
                .orElseThrow(() -> new RuntimeException("Default user not found"));
    }

    @GetMapping
    public ResponseEntity<List<VaultItem>> getAllVaultItems() {
        User currentUser = getCurrentUser();
        List<VaultItem> items = vaultItemRepository.findByUserId(currentUser.getId());
        
        // Decrypt passwords before sending to frontend
        items.forEach(item -> {
            item.setEncryptedPassword(EncryptionUtil.decrypt(item.getEncryptedPassword()));
        });
        
        return ResponseEntity.ok(items);
    }

    @PostMapping
    public ResponseEntity<VaultItem> createVaultItem(@RequestBody VaultItem vaultItem) {
        User currentUser = getCurrentUser();
        vaultItem.setUser(currentUser);
        
        // Encrypt password before saving
        vaultItem.setEncryptedPassword(EncryptionUtil.encrypt(vaultItem.getEncryptedPassword()));
        
        VaultItem savedItem = vaultItemRepository.save(vaultItem);
        
        // Decrypt back for the response
        savedItem.setEncryptedPassword(EncryptionUtil.decrypt(savedItem.getEncryptedPassword()));
        return ResponseEntity.ok(savedItem);
    }

    @PutMapping("/{id}")
    public ResponseEntity<VaultItem> updateVaultItem(@PathVariable Long id, @RequestBody VaultItem vaultItemRequest) {
        User currentUser = getCurrentUser();
        Optional<VaultItem> optionalItem = vaultItemRepository.findById(id);
        
        if (optionalItem.isEmpty() || !optionalItem.get().getUser().getId().equals(currentUser.getId())) {
            return ResponseEntity.notFound().build();
        }

        VaultItem existingItem = optionalItem.get();
        existingItem.setWebsiteName(vaultItemRequest.getWebsiteName());
        existingItem.setUsername(vaultItemRequest.getUsername());
        existingItem.setWebsiteUrl(vaultItemRequest.getWebsiteUrl());
        existingItem.setCategory(vaultItemRequest.getCategory());
        existingItem.setFavorite(vaultItemRequest.getFavorite() != null ? vaultItemRequest.getFavorite() : false);
        
        // Re-encrypt the incoming password if provided
        if (vaultItemRequest.getEncryptedPassword() != null && !vaultItemRequest.getEncryptedPassword().isEmpty()) {
            existingItem.setEncryptedPassword(EncryptionUtil.encrypt(vaultItemRequest.getEncryptedPassword()));
        }

        VaultItem updatedItem = vaultItemRepository.save(existingItem);
        
        // Decrypt back for response
        updatedItem.setEncryptedPassword(EncryptionUtil.decrypt(updatedItem.getEncryptedPassword()));
        return ResponseEntity.ok(updatedItem);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteVaultItem(@PathVariable Long id) {
        User currentUser = getCurrentUser();
        Optional<VaultItem> optionalItem = vaultItemRepository.findById(id);
        
        if (optionalItem.isEmpty() || !optionalItem.get().getUser().getId().equals(currentUser.getId())) {
            return ResponseEntity.notFound().build();
        }
        
        vaultItemRepository.delete(optionalItem.get());
        return ResponseEntity.ok().build();
    }
}
