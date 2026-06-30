package com.passwordvault.repository;

import com.passwordvault.entity.VaultItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VaultItemRepository extends JpaRepository<VaultItem, Long> {
    List<VaultItem> findByUserId(Long userId);
    List<VaultItem> findByUserIdAndFavoriteTrue(Long userId);
}
